const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const progressBar = document.getElementById("progressBar");
const progressContainer = document.querySelector(".progress-container");
const statusText = document.getElementById("status");
const deployLink = document.getElementById("deployLink");

// Ganti dengan token kamu dari https://vercel.com/account/tokens
const VERCEL_TOKEN = "vercel_pat_NBShLQ42dfsIkwwp4qPItDmT";

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});
fileInput.addEventListener("change", (e) => handleFiles(e.target.files));

async function handleFiles(files) {
  if (!files.length) return;
  statusText.textContent = "📦 Menyiapkan file...";
  progressContainer.style.display = "block";
  progressBar.style.width = "10%";

  const fileMap = {};
  for (const file of files) {
    const content = await file.text();
    fileMap[file.webkitRelativePath || file.name] = content;
  }

  statusText.textContent = "🚀 Mengupload ke Vercel...";
  progressBar.style.width = "50%";

  try {
    const res = await fetch("https://api.vercel.com/v13/deployments", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${VERCEL_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "vercel-html-uploader",
        files: Object.entries(fileMap).map(([path, data]) => ({
          file: path,
          data,
        })),
        target: "production",
      }),
    });

    const data = await res.json();

    if (data.url) {
      progressBar.style.width = "100%";
      statusText.textContent = "✅ Berhasil dideploy!";
      deployLink.href = "https://" + data.url;
      deployLink.textContent = deployLink.href;
    } else {
      throw new Error(data.error?.message || "Unknown error");
    }
  } catch (err) {
    statusText.textContent = "❌ Gagal upload: " + err.message;
    progressBar.style.width = "0%";
  }
}