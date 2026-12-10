let blockedPatterns = [
    /select\s+.*?from/i,
    /union\s+select/i,
    /drop\s+table/i,
    /insert\s+into/i,
    /delete\s+from/i,
    /update\s+.*?set/i,
    /<script.*?>/i,
    /onerror\s*=/i,
    /onload\s*=/i,
    /javascript:/i,
    /<img.*?>/i,
    /<iframe/i,
    /<svg/i,
    /document\.cookie/i,
    /alert\s*\(/i,
    /prompt\s*\(/i,
    /confirm\s*\(/i,
    /eval\s*\(/i
];

// Load custom signatures from storage if available
if (chrome && chrome.storage) {
    chrome.storage.local.get(['signatures'], (result) => {
        if (result.signatures && Array.isArray(result.signatures)) {
            try {
                blockedPatterns = result.signatures.map(s => {
                    const match = s.match(/^\/(.*)\/(\w*)$/);
                    return match ? new RegExp(match[1], match[2]) : new RegExp(s);
                });
            } catch (e) {
                // fallback to default if error
            }
        }
    });
}

// Map patterns to threat types
const patternThreatMap = [
    { pattern: /select\s+.*?from/i, type: 'SQL Injection' },
    { pattern: /union\s+select/i, type: 'SQL Injection' },
    { pattern: /drop\s+table/i, type: 'SQL Injection' },
    { pattern: /insert\s+into/i, type: 'SQL Injection' },
    { pattern: /delete\s+from/i, type: 'SQL Injection' },
    { pattern: /update\s+.*?set/i, type: 'SQL Injection' },
    { pattern: /<script.*?>/i, type: 'XSS' },
    { pattern: /onerror\s*=/i, type: 'XSS' },
    { pattern: /onload\s*=/i, type: 'XSS' },
    { pattern: /javascript:/i, type: 'XSS' },
    { pattern: /<img.*?>/i, type: 'XSS' },
    { pattern: /<iframe/i, type: 'XSS' },
    { pattern: /<svg/i, type: 'XSS' },
    { pattern: /document\.cookie/i, type: 'XSS' },
    { pattern: /alert\s*\(/i, type: 'XSS' },
    { pattern: /prompt\s*\(/i, type: 'XSS' },
    { pattern: /confirm\s*\(/i, type: 'XSS' },
    { pattern: /eval\s*\(/i, type: 'XSS' }
];

// Listen for blur events (user leaving input/textarea)
document.addEventListener("blur", function(event) {
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
        const value = event.target.value;
        for (let i = 0; i < patternThreatMap.length; i++) {
            const { pattern, type } = patternThreatMap[i];
            if (pattern.test(value)) {
                alert(`🚫 Suspicious input detected and cleared!\nThreat type: ${type}`);

                // Log detection to local storage
                const detection = {
                    time: new Date().toLocaleString(),
                    value: value,
                    threat: type
                };
                chrome.storage && chrome.storage.local.get(['detections'], (result) => {
                    const detections = result.detections || [];
                    detections.push(detection);
                    chrome.storage.local.set({ detections });
                });

                // Send log to Flask backend with public IP
                fetch('https://api.ipify.org?format=json')
                  .then(res => res.json())
                  .then(data => {
                    fetch('http://localhost:5000/log', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ip: data.ip,
                        time: detection.time,
                        threat: detection.threat,
                        value: detection.value
                      })
                    });
                  });

                // Use native setter to clear input in React/Vue controlled components
                const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                nativeInputValueSetter.call(event.target, "");
                
                // Trigger input event so frameworks update their state
                event.target.dispatchEvent(new Event('input', { bubbles: true }));
                
                break;
            }
        }
    }
}, true);
