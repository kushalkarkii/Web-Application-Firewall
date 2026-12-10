const defaultSignatures = [
  '/select\\s+.*?from/i',
  '/union\\s+select/i',
  '/drop\\s+table/i',
  '/insert\\s+into/i',
  '/delete\\s+from/i',
  '/update\\s+.*?set/i',
  '/<script.*?>/i',
  '/onerror\\s*=/i',
  '/onload\\s*=/i',
  '/javascript:/i',
  '/<img.*?>/i',
  '/<iframe/i',
  '/<svg/i',
  '/document\\.cookie/i',
  '/alert\\s*\\(/i',
  '/prompt\\s*\\(/i',
  '/confirm\\s*\\(/i',
  '/eval\\s*\\(/i'
];

function loadSignatures() {
  chrome.storage.local.get(['signatures'], (result) => {
    const sigs = result.signatures || defaultSignatures;
    document.getElementById('signatures').value = sigs.join('\n');
  });
}

document.getElementById('signatures-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const sigs = document.getElementById('signatures').value.split('\n').map(s => s.trim()).filter(Boolean);
  chrome.storage.local.set({ signatures: sigs }, () => {
    document.getElementById('save-status').textContent = 'Signatures saved!';
    setTimeout(() => document.getElementById('save-status').textContent = '', 1500);
  });
});

document.addEventListener('DOMContentLoaded', loadSignatures); 