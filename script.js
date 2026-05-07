const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const threshSlider = document.getElementById('threshold');
const featherSlider = document.getElementById('feather');
const threshVal = document.getElementById('thresh-val');
const featherVal = document.getElementById('feather-val');
const editorView = document.getElementById('editor-view');
const navActions = document.getElementById('nav-actions');

let currentImage = null;

// Ouverture fichier
dropZone.onclick = () => fileInput.click();
fileInput.onchange = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); };

// Drag and Drop
dropZone.ondragover = (e) => { e.preventDefault(); dropZone.style.borderColor = "var(--brand)"; };
dropZone.ondragleave = () => { dropZone.style.borderColor = "var(--border)"; };
dropZone.ondrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
};

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            dropZone.style.display = 'none';
            editorView.style.display = 'flex';
            navActions.style.display = 'flex';
            process();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Sliders
threshSlider.oninput = () => { threshVal.innerText = threshSlider.value; process(); };
featherSlider.oninput = () => { featherVal.innerText = featherSlider.value; process(); };

function process() {
    if (!currentImage) return;
    const t = parseInt(threshSlider.value);
    const f = parseInt(featherSlider.value);

    canvas.width = currentImage.width;
    canvas.height = currentImage.height;
    ctx.drawImage(currentImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const max = Math.max(data[i], data[i + 1], data[i + 2]);
        if (max < t) data[i + 3] = 0;
        else if (f > 0 && max < t + f) data[i + 3] = Math.round(255 * (max - t) / f);
    }

    ctx.putImageData(imageData, 0, 0);
    document.getElementById('img-result').src = canvas.toDataURL('image/png');
}

// Reset & Download
document.getElementById('btn-reset').onclick = () => location.reload();
document.getElementById('btn-download').onclick = () => {
    const link = document.createElement('a');
    link.download = 'clearcut-result.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
};