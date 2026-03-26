let dati = [];
let alienoSegreto = null;
let tentativiFatti = [];
let suggerimentiAttuali = [];
let selectedSuggerimentoIndex = -1;

/* --- SISTEMA LINGUA --- */
let lingua = localStorage.getItem('linguaPref') || 'it';

const DIZIONARIO = {
  it: {
    sottotitolo: "Indovina il personaggio misterioso di oggi!",
    placeholder: "Digita il nome di un personaggio...",
    btnInvia: "Invia",
    colAlieno: "Personaggio",
    colGenere: "Genere",
    colSpecie: "Specie",
    colSerie: "Serie",
    colFazione: "Fazione",
    colOmnitrix: "Omnitrix",
    colForma: "Forma",
    colColore: "Colore",
    colAltezza: "Altezza",
    colPeso: "Peso",
    toastErrore: "Personaggio non valido o già indovinato!",
    vittoriaMsg: "Hai indovinato il Personaggio Segreto:",
    btnRigioca: "Gioca ancora",
    disclaimer: "Questo è un progetto amatoriale creato da un fan, senza scopo di lucro. Ben 10 e tutti i personaggi associati sono marchi registrati di Cartoon Network / Warner Bros. Discovery. Questo sito non traccia gli utenti."
  },
  en: {
    sottotitolo: "Guess today's mystery character!",
    placeholder: "Type a character's name...",
    btnInvia: "Submit",
    colAlieno: "Character",
    colGenere: "Gender",
    colSpecie: "Species",
    colSerie: "Series",
    colFazione: "Faction",
    colOmnitrix: "Omnitrix",
    colForma: "Form",
    colColore: "Color",
    colAltezza: "Height",
    colPeso: "Weight",
    toastErrore: "Invalid character or already guessed!",
    vittoriaMsg: "You guessed the Secret Character:",
    btnRigioca: "Play again",
    disclaimer: "This is a non-profit fan-made project. Ben 10 and all associated characters are registered trademarks of Cartoon Network / Warner Bros. Discovery. This site does not track users."
  }
};

function applicaLingua(nuovaLingua) {
  lingua = nuovaLingua;
  localStorage.setItem('linguaPref', lingua);
  const dict = DIZIONARIO[lingua];

  document.documentElement.lang = lingua;
  document.getElementById('sottotitolo').textContent = dict.sottotitolo;
  document.getElementById('ricerca').placeholder = dict.placeholder;
  document.getElementById('invia').textContent = dict.btnInvia;
  
  document.getElementById('col-alieno').textContent = dict.colAlieno;
  document.getElementById('col-genere').textContent = dict.colGenere;
  document.getElementById('col-specie').textContent = dict.colSpecie;
  document.getElementById('col-serie').textContent = dict.colSerie;
  document.getElementById('col-fazione').textContent = dict.colFazione;
  document.getElementById('col-omnitrix').textContent = dict.colOmnitrix;
  document.getElementById('col-forma').textContent = dict.colForma;
  document.getElementById('col-colore').textContent = dict.colColore;
  document.getElementById('col-altezza').textContent = dict.colAltezza;
  document.getElementById('col-peso').textContent = dict.colPeso;

  document.getElementById('btn-rigioca').textContent = dict.btnRigioca;
  document.getElementById('testo-footer').textContent = dict.disclaimer;
  
  document.querySelectorAll('.flag').forEach(f => f.classList.remove('active'));
  document.querySelector(`.flag[data-lang="${lingua}"]`).classList.add('active');

  ridipingiGriglia();
}

function getAttributo(valore) {
  if (!valore) return 'Sconosciuto';
  if (typeof valore === 'object' && !Array.isArray(valore)) {
    return valore[lingua] || valore['it'] || 'Sconosciuto';
  }
  return valore.toString();
}

function getNome(alieno) {
  if (!alieno || !alieno.nome) return 'Sconosciuto';
  return getAttributo(alieno.nome);
}

function getArrayColori(alieno) {
  if (!alieno || !alieno.colore) return [];
  let colori = alieno.colore;
  if (typeof colori === 'object' && !Array.isArray(colori)) {
    colori = colori[lingua] || colori['it'] || [];
  }
  if (!Array.isArray(colori)) return [colori.toString()];
  return colori;
}

function confrontaColori(arrUtente, arrSegreto) {
  if (arrUtente.length === 0 || arrSegreto.length === 0) return 'rosso';
  const utenteNorm = arrUtente.map(normalizeTesto);
  const segretoNorm = arrSegreto.map(normalizeTesto);
  
  if (utenteNorm.length === segretoNorm.length && utenteNorm.every(c => segretoNorm.includes(c))) {
    return 'verde';
  }
  if (utenteNorm.some(c => segretoNorm.includes(c))) {
    return 'arancione';
  }
  return 'rosso';
}

function formattaAltezza(cm) {
  if (!cm || cm <= 0) return '???';
  if (lingua === 'en') {
    const totalInches = cm * 0.393701;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}"`;
  }
  return cm >= 100 ? `${(cm / 100).toFixed(2)}m` : `${cm}cm`;
}

function formattaPeso(kg) {
  if (!kg || kg <= 0) return '???';
  if (lingua === 'en') {
    const lbs = Math.round(kg * 2.20462);
    return `${lbs} lbs`;
  }
  if (kg < 1) return `${kg * 1000}g`;
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)}t` : `${kg}kg`;
}

/* --- CARICAMENTO DATI --- */
async function caricaDati() {
  try {
    const response = await fetch('data.json?v=' + new Date().getTime());
    dati = await response.json();
  } catch (err) {
    console.error("Errore nel caricamento:", err);
  }
}

function scegliAlienoDelGiorno() {
  const oggi = new Date().toISOString().slice(0, 10);
  const keyData = 'dataIndovinaAlieno';
  const keyId = 'idIndovinaAlieno';
  const keyTentativi = 'tentativiOggi';

  if (localStorage.getItem(keyData) === oggi) {
    const id = localStorage.getItem(keyId) || ""; 
    alienoSegreto = dati.find(a => a.id.toString() === id.toString()) || dati[0];
    
    const JSONTentativi = localStorage.getItem(keyTentativi);
    if (JSONTentativi) {
      const arrayID = JSON.parse(JSONTentativi);
      arrayID.forEach(idTentato => {
        const al = dati.find(a => a.id.toString() === idTentato.toString());
        if(al) {
          tentativiFatti.push(al.id);
          mostraRisultato(al, true); 
        }
      });
    }
  } else {
    // Esci dal set Pinzaglio (che per lui non fa parte del vero roaster giocabile)
    const validDati = dati.filter(a => a.id.toString() !== "A00");
    const alienoCasuale = validDati[Math.floor(Math.random() * validDati.length)];
    localStorage.setItem(keyData, oggi);
    localStorage.setItem(keyId, alienoCasuale.id.toString());
    localStorage.removeItem(keyTentativi); 
    alienoSegreto = alienoCasuale;
    tentativiFatti = [];
  }
}

function mostraToast(messaggio) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = messaggio;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function normalizeTesto(val) {
  return (val || 'Sconosciuto').toString().trim().toLowerCase();
}

function creaCellaAnimata(testo, statoColore, delayMs, skipAnimation = false) {
  const wrapper = document.createElement('div');
  wrapper.className = 'guess-cell-wrapper';

  const cell = document.createElement('div');
  cell.className = 'guess-cell';
  if (skipAnimation) cell.classList.add('flip', 'no-transition');

  const front = document.createElement('div');
  front.className = 'cell-front';
  front.textContent = '?'; 

  const back = document.createElement('div');
  back.className = 'cell-back';
  if (statoColore === 'verde') back.classList.add('bg-green');
  else if (statoColore === 'arancione') back.classList.add('bg-orange');
  else back.classList.add('bg-red');
  
  back.textContent = testo || '?';

  cell.appendChild(front);
  cell.appendChild(back);
  wrapper.appendChild(cell);

  if (!skipAnimation) {
    setTimeout(() => cell.classList.add('flip'), delayMs);
  }
  return wrapper;
}

function creaCellaImmagine(alieno, statoColore, delayMs, skipAnimation = false) {
  const wrapper = document.createElement('div');
  wrapper.className = 'guess-cell-wrapper tooltip-container';

  const cell = document.createElement('div');
  cell.className = 'guess-cell';
  if (skipAnimation) cell.classList.add('flip', 'no-transition');

  const front = document.createElement('div');
  front.className = 'cell-front';
  front.textContent = '?'; 

  const back = document.createElement('div');
  back.className = 'cell-back cell-image';
  if (statoColore === 'verde') back.classList.add('bg-green');
  else back.classList.add('bg-red');

  const fallbackNome = alieno.nome.en || alieno.nome.it;
  const imgName = fallbackNome.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  const img = document.createElement('img');
  img.src = `immagini/${imgName}.png`;
  img.alt = getNome(alieno);
  
  const textFallback = document.createElement('span');
  textFallback.textContent = getNome(alieno);
  textFallback.style.fontSize = '12px'; /* Font più piccolo per minimizzare overflow */
  textFallback.style.padding = '0 5px';
  textFallback.style.wordWrap = 'break-word';
  textFallback.style.lineHeight = '1.2';
  textFallback.style.display = 'none';

  img.onerror = () => {
    img.style.display = 'none';
    textFallback.style.display = 'inline';
  };
  
  back.appendChild(img);
  back.appendChild(textFallback);

  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip-text';
  tooltip.textContent = getNome(alieno);
  wrapper.appendChild(tooltip);

  cell.appendChild(front);
  cell.appendChild(back);
  wrapper.appendChild(cell);

  if (!skipAnimation) setTimeout(() => cell.classList.add('flip'), delayMs);
  return wrapper;
}

function creaCellaNumerica(valUtente, valSegreto, formatterFunc, delayMs, skipAnimation = false) {
  const wrapper = document.createElement('div');
  wrapper.className = 'guess-cell-wrapper';

  const cell = document.createElement('div');
  cell.className = 'guess-cell';
  if (skipAnimation) cell.classList.add('flip', 'no-transition');

  const front = document.createElement('div');
  front.className = 'cell-front';
  front.textContent = '?'; 

  const back = document.createElement('div');
  back.className = 'cell-back';
  
  let statoColore = 'rosso';
  let arrow = '';

  const numU = Number(valUtente) || 0;
  const numS = Number(valSegreto) || 0;

  if (numU > 0 && numS > 0) {
    if (numU === numS) {
      statoColore = 'verde';
    } else {
      arrow = numU < numS ? ' ▲' : ' ▼';
    }
  } else if (numU <= 0) {
    // Entrambi sconosciuti o tentativo utente sconosciuto
    arrow = '';
  } else if (numS <= 0) {
    // L'alieno segreto è sconosciuto, non posso dirti se è > o <
    arrow = '';
  }

  if (statoColore === 'verde') back.classList.add('bg-green');
  else back.classList.add('bg-red');
  
  back.textContent = formatterFunc(numU) + arrow;

  cell.appendChild(front);
  cell.appendChild(back);
  wrapper.appendChild(cell);

  if (!skipAnimation) setTimeout(() => cell.classList.add('flip'), delayMs);
  return wrapper;
}

function mostraRisultato(alienoUtente, skipAnimation = false) {
  const grid = document.getElementById('grid-risposte');
  const row = document.createElement('div');
  row.className = 'guess-row';

  const isPersonaggio = alienoUtente.id.toString() === alienoSegreto.id.toString();
  const isGenereCorretto = normalizeTesto(getAttributo(alienoUtente.genere)) === normalizeTesto(getAttributo(alienoSegreto.genere));
  const isSpecieCorretto = normalizeTesto(getAttributo(alienoUtente.specie)) === normalizeTesto(getAttributo(alienoSegreto.specie));
  const isSerieCorretto = normalizeTesto(getAttributo(alienoUtente.serie)) === normalizeTesto(getAttributo(alienoSegreto.serie));
  const isFazione = normalizeTesto(getAttributo(alienoUtente.fazione)) === normalizeTesto(getAttributo(alienoSegreto.fazione));
  const isOmnitrix = normalizeTesto(getAttributo(alienoUtente.omnitrix)) === normalizeTesto(getAttributo(alienoSegreto.omnitrix));
  const isForma = normalizeTesto(getAttributo(alienoUtente.forma)) === normalizeTesto(getAttributo(alienoSegreto.forma));

  const coloriUtente = getArrayColori(alienoUtente);
  const coloriSegreto = getArrayColori(alienoSegreto);
  const statoColore = confrontaColori(coloriUtente, coloriSegreto);

  const baseDelay = skipAnimation ? 0 : 300; 

  row.appendChild(creaCellaImmagine(alienoUtente, isPersonaggio ? 'verde' : 'rosso', baseDelay * 1, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.genere), isGenereCorretto ? 'verde' : 'rosso', baseDelay * 2, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.specie), isSpecieCorretto ? 'verde' : 'rosso', baseDelay * 3, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.serie), isSerieCorretto ? 'verde' : 'rosso', baseDelay * 4, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.fazione), isFazione ? 'verde' : 'rosso', baseDelay * 5, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.omnitrix), isOmnitrix ? 'verde' : 'rosso', baseDelay * 6, skipAnimation));
  row.appendChild(creaCellaAnimata(getAttributo(alienoUtente.forma), isForma ? 'verde' : 'rosso', baseDelay * 7, skipAnimation));
  row.appendChild(creaCellaAnimata(coloriUtente.length > 0 ? coloriUtente.join(', ') : '?', statoColore, baseDelay * 8, skipAnimation));
  row.appendChild(creaCellaNumerica(alienoUtente.altezza, alienoSegreto.altezza, formattaAltezza, baseDelay * 9, skipAnimation));
  row.appendChild(creaCellaNumerica(alienoUtente.peso, alienoSegreto.peso, formattaPeso, baseDelay * 10, skipAnimation));

  grid.prepend(row);

  if (isPersonaggio) {
    document.querySelector('.search-container').classList.add('hidden'); 
    if (!skipAnimation) {
      setTimeout(() => apriVittoria(), baseDelay * 11 + 400); 
    } else {
      apriVittoria();
    }
  }
}

function apriVittoria() {
  document.getElementById('win-message').innerHTML = `${DIZIONARIO[lingua].vittoriaMsg} <br><strong style="color:#39ff14; font-size:1.5rem;">${getNome(alienoSegreto).toUpperCase()}</strong>!`;
  document.getElementById('win-modal').classList.remove('hidden');
}

function ridipingiGriglia() {
  const grid = document.getElementById('grid-risposte');
  grid.innerHTML = '';
  document.querySelector('.search-container').classList.remove('hidden');

  tentativiFatti.forEach(idTentato => {
    const al = dati.find(a => a.id.toString() === idTentato.toString());
    if(al) mostraRisultato(al, true); 
  });
}

function updateDropdownSelection() {
  const items = document.querySelectorAll('.dropdown-item');
  items.forEach((item, index) => {
    if (index === selectedSuggerimentoIndex) {
      item.classList.add('selected');
      item.scrollIntoView({ block: 'nearest' });
    } else {
      item.classList.remove('selected');
    }
  });
}

function mostraSuggerimenti(testoinput) {
  const dropdown = document.getElementById('dropdown-suggerimenti');
  dropdown.innerHTML = '';
  suggerimentiAttuali = [];
  selectedSuggerimentoIndex = -1;
  
  if (!testoinput) {
    dropdown.classList.add('hidden');
    return;
  }

  const val = testoinput.toLowerCase();
  // Mostriamo TUTTO il roaster a eccezione dei già indovinati
  // Ignoriamo anche P00 EasterEgg per le ricerche utente standard (opzionale, ma l'utente diceva "non voglio appaia")
  suggerimentiAttuali = dati.filter(a => {
    if (a.id.toString() === "A00") return false;
    const nomeLocalizzato = getNome(a);
    const hasNameMatch = nomeLocalizzato.toLowerCase().includes(val);
    const notGuessedYet = !tentativiFatti.includes(a.id.toString());
    return hasNameMatch && notGuessedYet;
  });

  if (suggerimentiAttuali.length === 0) {
    dropdown.classList.add('hidden');
    return;
  }

  dropdown.classList.remove('hidden');
  selectedSuggerimentoIndex = 0; 

  suggerimentiAttuali.forEach((alieno, index) => {
    const div = document.createElement('div');
    div.className = 'dropdown-item';
    div.textContent = getNome(alieno);
    
    div.addEventListener('mouseenter', () => {
      selectedSuggerimentoIndex = index;
      updateDropdownSelection();
    });

    div.addEventListener('click', () => {
      document.getElementById('ricerca').value = getNome(alieno);
      dropdown.classList.add('hidden');
      inviaRisposta(alieno);
    });

    dropdown.appendChild(div);
  });

  updateDropdownSelection(); 
}

function inviaRisposta(alienoDiretto = null) {
  const input = document.getElementById('ricerca');
  const dropdown = document.getElementById('dropdown-suggerimenti');
  const testo = input.value.trim();

  let alienoUtente = alienoDiretto;

  if (!alienoUtente) {
    if (selectedSuggerimentoIndex >= 0 && selectedSuggerimentoIndex < suggerimentiAttuali.length) {
      alienoUtente = suggerimentiAttuali[selectedSuggerimentoIndex];
    } else if (suggerimentiAttuali.length > 0) {
      alienoUtente = suggerimentiAttuali[0];
    } else if (testo) {
      alienoUtente = dati.find(a => 
        getNome(a).toLowerCase() === testo.toLowerCase() && 
        !tentativiFatti.includes(a.id.toString())
      );
    }
  }

  if (!alienoUtente) {
    mostraToast(DIZIONARIO[lingua].toastErrore);
    return;
  }

  tentativiFatti.push(alienoUtente.id.toString());
  localStorage.setItem('tentativiOggi', JSON.stringify(tentativiFatti));
  mostraRisultato(alienoUtente);
  
  input.value = '';
  dropdown.classList.add('hidden');
  suggerimentiAttuali = [];
  selectedSuggerimentoIndex = -1;
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-container')) {
    document.getElementById('dropdown-suggerimenti').classList.add('hidden');
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  await caricaDati();
  applicaLingua(lingua);

  document.querySelectorAll('.flag').forEach(flag => {
    flag.addEventListener('click', (e) => applicaLingua(e.target.getAttribute('data-lang')));
  });

  scegliAlienoDelGiorno();

  const inputRicerca = document.getElementById('ricerca');
  const btnInvia = document.getElementById('invia');
  const btnRigioca = document.getElementById('btn-rigioca');

  btnInvia.addEventListener('click', () => inviaRisposta(null));
  inputRicerca.addEventListener('input', e => mostraSuggerimenti(e.target.value));
  
  inputRicerca.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!document.getElementById('dropdown-suggerimenti').classList.contains('hidden') && suggerimentiAttuali.length > 0) {
        selectedSuggerimentoIndex++;
        if (selectedSuggerimentoIndex >= suggerimentiAttuali.length) selectedSuggerimentoIndex = 0;
        updateDropdownSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!document.getElementById('dropdown-suggerimenti').classList.contains('hidden') && suggerimentiAttuali.length > 0) {
        selectedSuggerimentoIndex--;
        if (selectedSuggerimentoIndex < 0) selectedSuggerimentoIndex = suggerimentiAttuali.length - 1;
        updateDropdownSelection();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (inputRicerca.value.trim() !== '') inviaRisposta(null);
    }
  });

  btnRigioca.addEventListener('click', () => {
    localStorage.removeItem('dataIndovinaAlieno');
    localStorage.removeItem('idIndovinaAlieno');
    localStorage.removeItem('tentativiOggi');
    window.location.reload();
  });
});
