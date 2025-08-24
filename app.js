// Utilitaires
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const $ = sel => document.querySelector(sel);

// ----- Connexion -----
const loginForm = $('#loginForm');
if (loginForm){
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const pwd = $('#loginPassword').value;
    if(!emailRegex.test(email)){ return alert('Email invalide'); }
    if(pwd.length < 6){ return alert('Mot de passe trop court (min 6)'); }
    localStorage.setItem('cvhunt_user', JSON.stringify({email, plan: localStorage.getItem('cvhunt_plan')||'free'}));
    alert('Connexion réussie'); window.location.href = 'cv.html';
  });
}

// ----- Inscription -----
const signupForm = $('#signupForm');
if (signupForm){
  signupForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = $('#signupEmail').value.trim();
    const pwd = $('#signupPassword').value;
    const plan = $('#plan').value;
    if(!emailRegex.test(email)){ return alert('Email invalide'); }
    if(pwd.length < 6){ return alert('Mot de passe trop court (min 6)'); }
    localStorage.setItem('cvhunt_user', JSON.stringify({email, plan}));
    localStorage.setItem('cvhunt_plan', plan);
    alert('Compte créé'); window.location.href = 'cv.html';
  });
}

// ----- Éditeur CV -----
const saveBtn = $('#saveCv');
const previewEl = $('#cvPreview');
const inputs = {
  firstName: $('#cvFirstName'),
  lastName : $('#cvLastName'),
  title    : $('#cvTitle'),
  summary  : $('#cvSummary'),
  exp      : $('#cvExperience'),
  edu      : $('#cvEducation'),
  font     : $('#cvFont')
};

function loadCV(){
  const raw = localStorage.getItem('cvhunt_cv');
  return raw? JSON.parse(raw): null;
}
function saveCV(data){
  localStorage.setItem('cvhunt_cv', JSON.stringify(data));
}
function renderPreview(data){
  if(!previewEl) return;
  previewEl.style.fontFamily = data.font || 'Inter, system-ui, Arial';
  previewEl.innerHTML = `
    <h1>${(data.firstName||'') + ' ' + (data.lastName||'')}</h1>
    <p><em>${data.title||''}</em></p>
    <h3>Résumé</h3>
    <p>${(data.summary||'').replace(/\n/g,'<br>')}</p>
    <h3>Expériences</h3>
    <p>${(data.exp||'').replace(/\n/g,'<br>')}</p>
    <h3>Formations</h3>
    <p>${(data.edu||'').replace(/\n/g,'<br>')}</p>
  `;
}
function currentCVFromInputs(){
  return {
    firstName: inputs.firstName?.value || '',
    lastName : inputs.lastName?.value || '',
    title    : inputs.title?.value || '',
    summary  : inputs.summary?.value || '',
    exp      : inputs.exp?.value || '',
    edu      : inputs.edu?.value || '',
    font     : inputs.font?.value || 'Inter, system-ui, Arial'
  };
}

if (saveBtn){
  // Recharger si existant
  const cv = loadCV();
  if(cv){
    if(inputs.firstName) inputs.firstName.value = cv.firstName||'';
    if(inputs.lastName)  inputs.lastName.value  = cv.lastName||'';
    if(inputs.title)     inputs.title.value     = cv.title||'';
    if(inputs.summary)   inputs.summary.value   = cv.summary||'';
    if(inputs.exp)       inputs.exp.value       = cv.exp||'';
    if(inputs.edu)       inputs.edu.value       = cv.edu||'';
    if(inputs.font)      inputs.font.value      = cv.font||'Inter, system-ui, Arial';
    renderPreview(cv);
  }
  saveBtn.addEventListener('click', ()=>{
    const data = currentCVFromInputs();
    saveCV(data);
    renderPreview(data);
    alert('CV sauvegardé (local)');
  });
} else if (previewEl){
  // Sur la page CV sans éditeur présent
  const cv = loadCV() || {};
  renderPreview(cv);
}

// ----- Téléchargements -----
const downloadPdfBtn = $('#downloadPdf');
const downloadDocBtn = $('#downloadDoc');

function downloadBlob(filename, mime, content){
  const blob = new Blob([content], {type: mime});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

function cvAsPlainText(cv){
  return `${cv.firstName||''} ${cv.lastName||''}
${cv.title||''}

Résumé:
${cv.summary||''}

Expériences:
${cv.exp||''}

Formations:
${cv.edu||''}
`;
}

function cvAsHtml(cv){
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>CV</title></head><body>
  <h1>${(cv.firstName||'') + ' ' + (cv.lastName||'')}</h1>
  <p><em>${cv.title||''}</em></p>
  <h3>Résumé</h3><p>${(cv.summary||'').replace(/\n/g,'<br>')}</p>
  <h3>Expériences</h3><p>${(cv.exp||'').replace(/\n/g,'<br>')}</p>
  <h3>Formations</h3><p>${(cv.edu||'').replace(/\n/g,'<br>')}</p>
  </body></html>`;
}

if (downloadPdfBtn){
  downloadPdfBtn.addEventListener('click', ()=>{
    const cv = loadCV() || currentCVFromInputs();
    // Simple PDF placeholder via texte; pour un vrai PDF, intégrer jsPDF plus tard.
    downloadBlob('CV.pdf', 'application/pdf', cvAsPlainText(cv));
  });
}
if (downloadDocBtn){
  downloadDocBtn.addEventListener('click', ()=>{
    const cv = loadCV() || currentCVFromInputs();
    // Document Word basique (HTML lisible par Word)
    const html = cvAsHtml(cv);
    downloadBlob('CV.doc', 'application/msword', html);
  });
}
