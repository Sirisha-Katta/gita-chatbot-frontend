
import React from 'react';

const Message = ({ message }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatResponse = (content) => {
    // Check if content contains verse structure
    if (content.includes('🕉️ Sanskrit:') || content.includes('📜 English Translation:')) {
      return formatVerseContent(content);
    }

    // Split content into sections based on **headers**
    const sections = content.split(/\*\*([^*]+)\*\*:?\s*/);
    const formatted = [];
    
    for (let i = 0; i < sections.length; i += 2) {
      const header = sections[i + 1];
      const text = sections[i + 2];
      
      if (header && text) {
        formatted.push({
          header: header.trim(),
          content: text.trim()
        });
      } else if (sections[i] && sections[i].trim()) {
        // Handle any text that doesn't have a header
        formatted.push({
          header: null,
          content: sections[i].trim()
        });
      }
    }
    
    return formatted.map((section, index) => {
      if (!section.header) {
        return (
          <div key={index} className="response-section">
            <p className="response-content">{section.content}</p>
          </div>
        );
      }
      
      // Skip Sanskrit and English sections since they're already displayed in verse section
      const headerType = section.header.toLowerCase();
      if (headerType.includes('sanskrit') || headerType.includes('english')) {
        return null;
      }
      
      // Different styling based on header type
      let sectionClass = 'response-section';
      let headerClass = 'section-header';
      
      if (headerType.includes('guidance') || headerType.includes('teaching')) {
        sectionClass += ' guidance-section';
        headerClass += ' guidance-header';
      } else if (headerType.includes('practical') || headerType.includes('steps')) {
        sectionClass += ' practical-section';
        headerClass += ' practical-header';
      } else if (headerType.includes('verse') || headerType.includes('reference')) {
        sectionClass += ' verse-section';
        headerClass += ' verse-header';
      } else if (headerType.includes('encouragement')) {
        sectionClass += ' encouragement-section';
        headerClass += ' encouragement-header';
      }
      
      return (
        <div key={index} className={sectionClass}>
          <h4 className={headerClass}>{section.header}</h4>
          {section.content.includes('•') ? (
            // Handle bullet points
            <ul className="response-list">
              {section.content.split('•').filter(item => item.trim()).map((item, itemIndex) => (
                <li key={itemIndex}>{item.trim()}</li>
              ))}
            </ul>
          ) : (
            <p className="response-content">{section.content}</p>
          )}
        </div>
      );
    }).filter(Boolean); // Remove null entries
  };

  const formatVerseContent = (content) => {
    const parts = [];
    let currentIndex = 0;

    // Helper function to detect Sanskrit text
    const isLikelySanskritText = (text) => {
      // Common Sanskrit patterns and characters
      const sanskritPatterns = [
        /[एवंबुद्धेःपरंस्तभ्यात्मानमजहिशत्रुंमहाबाहोकामरूपंदुरासदम्।]/,
        /.*[ंःम्].*।.*/, // Common Sanskrit endings
        /.*[ए][वं].*/, // Common Sanskrit combinations
        /.*[त्र][ुं].*/ // Common Sanskrit combinations
      ];
      return sanskritPatterns.some(pattern => pattern.test(text));
    };

    // Parse the content line by line
    const lines = content.split('\n').filter(line => line.trim());
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Chapter and Verse Reference (e.g., "📖 Chapter 3, Verse 43")
      if (line.match(/^📖\s*(Chapter\s*\d+,?\s*Verse\s*\d+|Chapter\s*\d+|Verse\s*\d+)/i)) {
        parts.push({
          type: 'verse-reference',
          content: line.replace(/^📖\s*/, ''),
          className: 'verse-reference-section'
        });
      }
      
      // Sanskrit verse - check for both header line and content line
      else if (line.startsWith('🕉️ Sanskrit:')) {
        const sanskritText = line.replace('🕉️ Sanskrit:', '').trim();
        
        // If there's content on the same line, use it
        if (sanskritText) {
          parts.push({
            type: 'sanskrit',
            content: sanskritText,
            className: 'sanskrit-verse-section'
          });
        } else {
          // If no content on same line, look for next line
          const nextLine = lines[i + 1];
          if (nextLine && nextLine.trim() && !nextLine.match(/^[📖📜💡🕉️]/)) {
            parts.push({
              type: 'sanskrit',
              content: nextLine.trim(),
              className: 'sanskrit-verse-section'
            });
            i++; // Skip the next line since we've processed it
          } else {
            // Just add the header without content
            parts.push({
              type: 'sanskrit-header-only',
              content: '',
              className: 'sanskrit-verse-section'
            });
          }
        }
      }
      
      // English translation
      else if (line.startsWith('📜 English Translation:')) {
        const englishText = line.replace('📜 English Translation:', '').trim();
        parts.push({
          type: 'english-translation',
          content: englishText,
          className: 'english-translation-section'
        });
      }
      
      // Verse relation/explanation
      else if (line.startsWith('💡 How this verse relates') || line.includes('How this verse relates')) {
        const explanationText = line.replace(/^💡\s*How this verse relates[^:]*:\s*/i, '').trim();
        parts.push({
          type: 'verse-explanation',
          content: explanationText,
          className: 'verse-explanation-section'
        });
      }
      
      // General guidance or teaching
      else if (line.includes('My dear student') || line.includes('dear friend') || line.includes('teaches that')) {
        parts.push({
          type: 'guidance',
          content: line,
          className: 'spiritual-guidance-section'
        });
      }
      
      // Any other content (but skip if it's Sanskrit text that should be captured above)
      else if (line.length > 0 && !isLikelySanskritText(line)) {
        parts.push({
          type: 'general',
          content: line,
          className: 'general-content-section'
        });
      }
    }

    return parts.map((part, index) => {
      switch (part.type) {
        case 'verse-reference':
          return (
            <div key={index} className={part.className}>
              <h3 className="verse-reference-header">
                <span className="verse-reference-icon">📿</span>
                <span className="verse-reference-text">{part.content}</span>
              </h3>
            </div>
          );
          
        case 'sanskrit':
          return (
            <div key={index} className={part.className}>
              <h4 className="sanskrit-header">
                {/* <span className="sanskrit-icon">🕉️</span> */}
                {/* <span className="sanskrit-label">Sacred Verse</span> */}
              </h4>
              {part.content && <p className="sanskrit-text">{part.content}</p>}
            </div>
          );

        case 'sanskrit-header-only':
          return (
            <div key={index} className={part.className}>
              <h4 className="sanskrit-header">
                {/* <span className="sanskrit-icon">🕉️</span> */}
                {/* <span className="sanskrit-label">Sacred Verse"</span> */}
              </h4>
            </div>
          );
          
          
        case 'english-translation':
          return (
            <div key={index} className={part.className}>
              <h4 className="translation-header">
                <span className="translation-icon">📜</span>
                <span className="translation-label">Divine Meaning</span>
              </h4>
              <p className="translation-text">{part.content}</p>
            </div>
          );
          
        case 'verse-explanation':
          return (
            <div key={index} className={part.className}>
              <h4 className="explanation-header">
                <span className="explanation-icon">💡</span>
                <span className="explanation-label">Krishna's Teaching</span>
              </h4>
              <p className="explanation-text">{part.content}</p>
            </div>
          );
          
        // case 'guidance':
        //   return (
        //     <div key={index} className={part.className}>
        //       <h4 className="guidance-header">
        //         <span className="guidance-icon">🙏</span>
        //         <span className="guidance-label">Spiritual Guidance:</span>
        //       </h4>
        //       <p className="guidance-text">{part.content}</p>
        //     </div>
        //   );
          
        default:
          return (
            <div key={index} className={part.className}>
              <p className="general-content-text">{part.content}</p>
            </div>
          );
      }
    });
  };

  const renderVerseSection = (message) => {
    // Only render if we have verse data
    if (!message.verse_reference && !message.sanskrit_verse && !message.english_translation) {
      return null;
    }

    return (
      <div className="verse-section">
        {/* Chapter and Verse Reference */}
        {(message.chapter || message.verse_number || message.verse_reference) && (
          <div className="verse-reference">
            <h4 className="verse-header">
              📿 {message.verse_reference || 
                   `${message.chapter ? `CHAPTER ${message.chapter}` : ''}${
                     message.chapter && message.verse_number ? ', ' : ''
                   }${message.verse_number ? `VERSE ${message.verse_number}` : ''}`
                  }
            </h4>
          </div>
        )}

        {/* Sanskrit Verse */}
        {message.sanskrit_verse && (
          <div className="sanskrit-verse">
            <h5 className="sanskrit-header">🕉️ Sanskrit:</h5>
            <div className="sanskrit-text">{message.sanskrit_verse}</div>
          </div>
        )}

        {/* English Translation */}
        {message.english_translation && (
          <div className="english-translation">
            <h5 className="english-header">📖 English Translation:</h5>
            <div className="english-text">{message.english_translation}</div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`message ${message.type}`}>
      <div className="message-content">
        {message.type === 'user' && (
          <>
            <div className="message-header">
              <span className="user-icon">👤</span>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
            <div className="message-text">{message.content}</div>
          </>
        )}

        {message.type === 'bot' && (
          <>
            <div className="message-header">
              <span className="bot-icon">🕉️</span>
              <span className="bot-name">Gita Wisdom</span>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
            
            {/* Render verse section first if available */}
            {/* {renderVerseSection(message)} */}
            
            {/* Then render the formatted response */}
            <div className="bot-response">
              {formatResponse(message.content)}
            </div>
          </>
        )}

        {message.type === 'error' && (
          <>
            <div className="message-header">
              <span className="error-icon">⚠️</span>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
            <div className="error-text">{message.content}</div>
          </>
        )}
      </div>
    </div>
  );
};

export default Message;