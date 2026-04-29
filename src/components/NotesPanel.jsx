import { useMemo, useState } from 'react'
import { jsPDF } from 'jspdf'

function buildFlashcards(item) {
  if (!item?.notes?.length) return []

  return item.notes.map((note, index) => ({
    id: `${item.id}-${index}`,
    question: `What should you remember from point ${index + 1}?`,
    answer: note,
  }))
}

export default function NotesPanel({ item, userNotes, onUpdateNotes }) {
  const [activeTab, setActiveTab] = useState('official')
  const [revealedCards, setRevealedCards] = useState({})

  const flashcards = useMemo(() => buildFlashcards(item), [item])

  const handleDownloadPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(22)
    doc.setTextColor(32, 76, 60)
    doc.text('LearnX Study Kit', 14, 20)

    doc.setFontSize(15)
    doc.setTextColor(15, 23, 42)
    doc.text(`Lesson: ${item.title}`, 14, 34)
    doc.text(`Track: ${item.playlist || 'General'} | Type: ${item.type || 'General'}`, 14, 42)

    let yPos = 56
    const writeParagraph = (title, paragraphs) => {
      doc.setFont(undefined, 'bold')
      doc.text(title, 14, yPos)
      yPos += 8
      doc.setFont(undefined, 'normal')

      paragraphs.forEach((paragraph) => {
        const split = doc.splitTextToSize(paragraph, 180)
        if (yPos + split.length * 7 > 280) {
          doc.addPage()
          yPos = 20
        }
        doc.text(split, 14, yPos)
        yPos += split.length * 7 + 5
      })

      yPos += 6
    }

    if (item.notes?.length) {
      writeParagraph('Official notes', item.notes)
    }

    writeParagraph('Personal notes', userNotes ? [userNotes] : ['No personal notes written yet.'])
    doc.save(`${item.title.replace(/\s+/g, '_')}_Study_Kit.pdf`)
  }

  const toggleCard = (cardId) => {
    setRevealedCards(previous => ({ ...previous, [cardId]: !previous[cardId] }))
  }

  return (
    <div className="notes-container">
      <div className="notes-header-section">
        <div className="notes-top-row">
          <div>
            <span className="notes-tag">{item.type || 'General'}</span>
            <h4 className="notes-title">{item.title}</h4>
            <p className="notes-subtitle">{item.playlist || 'General'} • {item.estimatedMinutes || 18} min study block</p>
          </div>

          <button onClick={handleDownloadPDF} className="download-btn">
            Export PDF
          </button>
        </div>

        <div className="notes-tabs">
          <button
            className={activeTab === 'official' ? 'active' : ''}
            onClick={() => setActiveTab('official')}
          >
            Study Notes
          </button>
          <button
            className={activeTab === 'personal' ? 'active' : ''}
            onClick={() => setActiveTab('personal')}
          >
            My Notes
          </button>
          <button
            className={activeTab === 'flashcards' ? 'active' : ''}
            onClick={() => setActiveTab('flashcards')}
          >
            Flashcards
          </button>
        </div>
      </div>

      <div className="notes-scroll-area">
        {activeTab === 'official' && (
          <div className="notes-content">
            {item.notes?.length ? item.notes.map((note, index) => (
              <article key={`${item.id}-${index}`} className="note-block">
                <span>Key idea {index + 1}</span>
                <p className="note-paragraph">{note}</p>
              </article>
            )) : (
              <p className="empty-notes">No official notes are available for this lesson yet.</p>
            )}
          </div>
        )}

        {activeTab === 'personal' && (
          <textarea
            value={userNotes}
            onChange={(event) => onUpdateNotes(event.target.value)}
            placeholder="Capture takeaways, questions, or implementation ideas. Notes save automatically per lesson."
            className="personal-notes-input"
          />
        )}

        {activeTab === 'flashcards' && (
          <div className="flashcards-grid">
            {flashcards.length ? flashcards.map((card) => (
              <button key={card.id} className="flashcard" onClick={() => toggleCard(card.id)}>
                <span>Tap to {revealedCards[card.id] ? 'hide' : 'reveal'}</span>
                <strong>{card.question}</strong>
                <p>{revealedCards[card.id] ? card.answer : 'Answer hidden until you reveal it.'}</p>
              </button>
            )) : (
              <p className="empty-notes">Add official notes to generate quick flashcards.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
