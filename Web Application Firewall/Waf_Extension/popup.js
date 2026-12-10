document.addEventListener('DOMContentLoaded', () => {
  // Show extension status
  document.getElementById('status').textContent = 'Status: Active';

  // Fetch recent detections from local storage
  chrome.storage.local.get(['detections'], (result) => {
    const detections = result.detections || [];
    const list = document.getElementById('detections-list');
    if (detections.length === 0) {
      list.innerHTML = '<li>No suspicious input detected yet.</li>';
    } else {
      detections.slice(-10).reverse().forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.time}: [${item.threat || 'Unknown'}] ${item.value}`;
        list.appendChild(li);
      });
    }
  });
}); 