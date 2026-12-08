// Éditeur live, copie CSS/HTML, export canvas PNG et partage (Semeur Numérique Gabon)

export function initEditor(selectedTemplate = null) {
  const inputTitre = document.getElementById("input-titre-culte");
  const inputVerset = document.getElementById("input-verset");
  const inputHoraire = document.getElementById("input-horaire");
  const apercuTitre = document.getElementById("prev-titre");
  const apercuVerset = document.getElementById("prev-verset");
  const apercuHoraire = document.getElementById("prev-horaire");
  const apercuVisuel = document.getElementById("aperçu-visuel");

  if (selectedTemplate) {
    if (inputTitre) inputTitre.value = selectedTemplate.titre;
    if (inputVerset) inputVerset.value = selectedTemplate.verset;
    if (inputHoraire) inputHoraire.value = selectedTemplate.horaire;
    if (apercuVisuel) {
      apercuVisuel.className = `preview-card ${selectedTemplate.style || 'template-style-1'}`;
    }
  }

  function updatePreview() {
    if (apercuTitre && inputTitre) apercuTitre.textContent = inputTitre.value;
    if (apercuVerset && inputVerset) apercuVerset.textContent = inputVerset.value;
    if (apercuHoraire && inputHoraire) apercuHoraire.textContent = inputHoraire.value;
  }

  if (inputTitre) inputTitre.addEventListener("input", updatePreview);
  if (inputVerset) inputVerset.addEventListener("input", updatePreview);
  if (inputHoraire) inputHoraire.addEventListener("input", updatePreview);
  updatePreview();

  // Copier le code CSS/HTML
  const btnCopier = document.getElementById("btn-copier-css");
  if (btnCopier) {
    btnCopier.onclick = () => {
      const codeHtml = `<div class="preview-card ${apercuVisuel ? apercuVisuel.className : 'template-style-1'}">\n  <div class="preview-badge">Semeur Gabon</div>\n  <h4>${inputTitre ? inputTitre.value : ''}</h4>\n  <p>${inputVerset ? inputVerset.value : ''}</p>\n  <div class="preview-footer">${inputHoraire ? inputHoraire.value : ''}</div>\n</div>`;
      const fallbackCopy = () => {
        const textArea = document.createElement("textarea");
        textArea.value = codeHtml;
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          const successful = document.execCommand('copy');
          if (successful) {
            alert("Code HTML/CSS copié dans le presse-papier !");
          } else {
            alert("Impossible de copier le code.");
          }
        } catch (err) {
          console.error("Erreur de copie fallback:", err);
          alert("Impossible de copier automatiquement le code.");
        }
        document.body.removeChild(textArea);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(codeHtml).then(() => {
          alert("Code HTML/CSS copié dans le presse-papier ! Prêt à être collé.");
        }).catch(err => {
          console.warn("Clipboard API refusée, utilisation du fallback:", err);
          fallbackCopy();
        });
      } else {
        fallbackCopy();
      }
    };
  }

  // Télécharger image PNG via Canvas HTML5
  const btnTelecharger = document.getElementById("btn-telecharger-img");
  if (btnTelecharger) {
    btnTelecharger.onclick = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d");

      // Fond dégradé
      const gradient = ctx.createLinearGradient(0, 0, 1080, 1080);
      gradient.addColorStop(0, "#1b5e20");
      gradient.addColorStop(1, "#0f3812");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1080);

      // Bordure dorée
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 24;
      ctx.strokeRect(12, 12, 1056, 1056);

      // Badge
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.roundRect(80, 80, 320, 60, 30);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("SEMEUR NUMÉRIQUE GABON", 110, 120);

      // Titre
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px sans-serif";
      wrapText(ctx, inputTitre ? inputTitre.value : "", 80, 280, 920, 80);

      // Verset
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "38px sans-serif";
      wrapText(ctx, inputVerset ? inputVerset.value : "", 80, 520, 920, 55);

      // Horaire / Lieu
      ctx.fillStyle = "#d4af37";
      ctx.font = "bold 34px sans-serif";
      ctx.fillText(inputHoraire ? inputHoraire.value : "", 80, 960);

      // Téléchargement
      const link = document.createElement("a");
      link.download = "semeur-gabon-culte.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
  }

  // Partage WhatsApp
  const btnPartageWa = document.getElementById("btn-partage-wa");
  if (btnPartageWa) {
    btnPartageWa.onclick = () => {
      const texte = `🙏 *SEMEUR NUMÉRIQUE GABON* 🙏\n\n*${inputTitre ? inputTitre.value : ''}*\n${inputVerset ? inputVerset.value : ''}\n\n📍 ${inputHoraire ? inputHoraire.value : ''}\n\n_Généré via Semeur Numérique Gabon._`;
      const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(texte)}`;
      window.open(url, "_blank");
    };
  }

  // Bouton Ajouter aux favoris depuis l'éditeur
  const btnAjouterFav = document.getElementById("btn-ajouter-favoris");
  if (btnAjouterFav) {
    btnAjouterFav.onclick = () => {
      import("./storage.js").then(({ basculerFavori }) => {
        const currentTemp = {
          id: "custom-" + Date.now(),
          titre: inputTitre ? inputTitre.value : "Modèle personnalisé",
          verset: inputVerset ? inputVerset.value : "",
          horaire: inputHoraire ? inputHoraire.value : "",
          style: apercuVisuel ? apercuVisuel.className.replace("preview-card", "").trim() : "template-style-1"
        };
        basculerFavori(currentTemp);
        alert("Modèle ajouté aux favoris avec succès !");
      });
    };
  }
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  for(let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      context.fillText(line, x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line, x, y);
}
