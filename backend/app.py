from __future__ import annotations

from collections import deque
from math import hypot
from pathlib import Path
from threading import Lock
from time import monotonic
from typing import Any

import cv2
import mediapipe as mp
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
import torch
from transformers import AutoTokenizer, AutoModelForQuestionAnswering
from mediapipe.tasks.python import BaseOptions
from mediapipe.tasks.python import vision


EAR_THRESHOLD = 0.24
EYE_CLOSED_FRAME_LIMIT = 5
FACE_LOST_FRAME_LIMIT = 5
MODEL_PATH = Path(__file__).resolve().parent / "models" / "face_landmarker.task"
LEFT_EYE = (33, 160, 158, 133, 153, 144)
RIGHT_EYE = (362, 385, 387, 263, 373, 380)


class FocusTracker:
    def __init__(self) -> None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Missing model asset: {MODEL_PATH}")

        options = vision.FaceLandmarkerOptions(
            base_options=BaseOptions(model_asset_path=str(MODEL_PATH)),
            running_mode=vision.RunningMode.VIDEO,
            num_faces=1,
            min_face_detection_confidence=0.45,
            min_face_presence_confidence=0.45,
            min_tracking_confidence=0.45,
        )

        self._lock = Lock()
        self._landmarker = vision.FaceLandmarker.create_from_options(options)
        self._start_time = monotonic()
        self.reset()

    def reset(self) -> None:
        with self._lock:
            self.attention = 100.0
            self.closed_frames = 0
            self.lost_frames = 0
            self.ear_history: deque[float] = deque(maxlen=10)
            self.last_status = "PAUSED"
            self.last_ear = None

    def analyze(self, frame_bgr: np.ndarray) -> dict[str, Any]:
        with self._lock:
            rgb_frame = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
            timestamp_ms = max(1, int((monotonic() - self._start_time) * 1000))
            result = self._landmarker.detect_for_video(mp_image, timestamp_ms)

            if not result.face_landmarks:
                self.lost_frames += 1
                self.closed_frames = 0

                if self.lost_frames > FACE_LOST_FRAME_LIMIT:
                    self.attention -= 1.0
                    self.last_status = "DISTRACTED"

                return self._payload(face_detected=False, avg_ear=None)

            self.lost_frames = 0
            face_landmarks = result.face_landmarks[0]
            height, width = frame_bgr.shape[:2]

            left_ear = self._eye_ratio(face_landmarks, LEFT_EYE, width, height)
            right_ear = self._eye_ratio(face_landmarks, RIGHT_EYE, width, height)
            current_ear = (left_ear + right_ear) / 2

            self.ear_history.append(current_ear)
            avg_ear = sum(self.ear_history) / len(self.ear_history)
            self.last_ear = avg_ear

            if avg_ear < EAR_THRESHOLD:
                self.closed_frames += 1

                if self.closed_frames > EYE_CLOSED_FRAME_LIMIT:
                    self.attention -= 1.5
                    self.last_status = "SLEEP"
                else:
                    self.attention -= 0.4
                    self.last_status = "WARNING"
            else:
                self.closed_frames = 0
                self.attention += 0.7
                self.last_status = "FOCUSED"

            return self._payload(face_detected=True, avg_ear=avg_ear)

    def state(self) -> dict[str, Any]:
        with self._lock:
            return self._payload(face_detected=self.lost_frames == 0, avg_ear=self.last_ear)

    def _payload(self, face_detected: bool, avg_ear: float | None) -> dict[str, Any]:
        self.attention = max(0.0, min(100.0, self.attention))
        return {
            "status": self.last_status,
            "focus_score": round(self.attention),
            "face_detected": face_detected,
            "avg_ear": round(avg_ear, 4) if avg_ear is not None else None,
            "closed_frames": self.closed_frames,
            "lost_frames": self.lost_frames,
            "threshold": EAR_THRESHOLD,
        }

    @staticmethod
    def _eye_ratio(landmarks: list[Any], indices: tuple[int, int, int, int, int, int], width: int, height: int) -> float:
        points = [
            (landmarks[index].x * width, landmarks[index].y * height)
            for index in indices
        ]

        vertical_a = hypot(points[1][0] - points[5][0], points[1][1] - points[5][1])
        vertical_b = hypot(points[2][0] - points[4][0], points[2][1] - points[4][1])
        horizontal = hypot(points[0][0] - points[3][0], points[0][1] - points[3][1])

        if horizontal == 0:
            return 0.0

        return (vertical_a + vertical_b) / (2 * horizontal)


app = Flask(__name__)
CORS(app)
tracker = FocusTracker()

# Document QA state
uploaded_document_context = ""
qa_model = None
qa_tokenizer = None

def get_qa_model():
    global qa_model, qa_tokenizer
    if qa_model is None:
        print("Loading local QA model...")
        model_name = "distilbert-base-cased-distilled-squad"
        qa_tokenizer = AutoTokenizer.from_pretrained(model_name)
        qa_model = AutoModelForQuestionAnswering.from_pretrained(model_name)
        print("Model loaded.")
    return qa_model, qa_tokenizer

def extract_answer(question, context):
    model, tokenizer = get_qa_model()
    # Truncate context to max length supported by model
    inputs = tokenizer(question, context, return_tensors="pt", max_length=512, truncation=True)
    with torch.no_grad():
        outputs = model(**inputs)
    
    answer_start_index = outputs.start_logits.argmax()
    answer_end_index = outputs.end_logits.argmax()
    
    predict_answer_tokens = inputs.input_ids[0, answer_start_index : answer_end_index + 1]
    answer = tokenizer.decode(predict_answer_tokens, skip_special_tokens=True)
    
    # Calculate a rough confidence proxy (not a true probability percentage, but bounded loosely)
    score = max(0.0, min(100.0, (outputs.start_logits.max().item() + outputs.end_logits.max().item()) * 5))
    return answer, score


@app.route("/")
def index() -> Any:
    return jsonify({"status": "Backend is running properly!"})


@app.get("/api/focus/health")
def health() -> Any:
    return jsonify(
        {
            "status": "ready",
            "mode": "flask-mediapipe-face-landmarker",
            "threshold": EAR_THRESHOLD,
            "model_path": str(MODEL_PATH),
        }
    )


@app.get("/api/focus/state")
def state() -> Any:
    return jsonify(tracker.state())


@app.post("/api/focus/reset")
def reset() -> Any:
    tracker.reset()
    return jsonify({"status": "reset"})


@app.post("/api/focus/analyze")
def analyze() -> Any:
    frame = request.files.get("frame")
    if frame is None:
        return jsonify({"error": "frame is required"}), 400

    image_buffer = np.frombuffer(frame.read(), dtype=np.uint8)
    decoded = cv2.imdecode(image_buffer, cv2.IMREAD_COLOR)
    if decoded is None:
        return jsonify({"error": "unable to decode frame"}), 400

    result = tracker.analyze(decoded)
    return jsonify(result)


@app.post("/api/documents/upload")
def upload_document() -> Any:
    global uploaded_document_context
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file provided"}), 400
    
    try:
        content = file.read().decode("utf-8")
        uploaded_document_context = content
        get_qa_model() # Start loading model in memory
        return jsonify({"status": "success", "message": "Document uploaded and processed offline."})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.post("/api/documents/ask")
def ask_document() -> Any:
    global uploaded_document_context
    if not uploaded_document_context:
        return jsonify({"error": "No document uploaded yet."}), 400
        
    data = request.get_json()
    if not data or not data.get("question"):
        return jsonify({"error": "Question is required."}), 400
        
    try:
        answer, score = extract_answer(data.get("question"), uploaded_document_context)
        
        if not answer or answer.strip() == "" or answer == "[CLS]":
             md_answer = "I could not find an answer to that question in the uploaded document."
        else:
             score = round(score, 1)
             md_answer = f"{answer}\n\n*(Confidence Proxy: {score}% extracted from local document)*"
             
        return jsonify({"answer": md_answer})
    except Exception as e:
        return jsonify({"error": f"Failed to process locally: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
