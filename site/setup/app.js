(function () {
  'use strict';

  var PREFIX = 'CAPRI1.';

  var groqEl = document.getElementById('groq');
  var fishKeyEl = document.getElementById('fishkey');
  var fishVoiceEl = document.getElementById('fishvoice');
  var statusEl = document.getElementById('status');
  var resultEl = document.getElementById('result');
  var codeEl = document.getElementById('code');
  var generateBtn = document.getElementById('generate');
  var copyBtn = document.getElementById('copy');

  function setStatus(message, kind) {
    statusEl.textContent = message || '';
    statusEl.classList.remove('ok', 'err');
    if (kind === 'ok') {
      statusEl.classList.add('ok');
    } else if (kind === 'err') {
      statusEl.classList.add('err');
    }
  }

  function base64Url(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function makeCode(payload) {
    return PREFIX + base64Url(JSON.stringify(payload));
  }

  function generate() {
    var groq = groqEl.value.trim();
    var fish = fishKeyEl.value.trim();
    var voice = fishVoiceEl.value.trim();

    if (!groq && !fish) {
      setStatus('Cole pelo menos a chave da Groq para gerar o código.', 'err');
      resultEl.hidden = true;
      return;
    }

    if (groq && groq.indexOf('gsk_') !== 0) {
      setStatus('A chave da Groq deve começar com gsk_. Confira se copiou a chave inteira.', 'err');
      resultEl.hidden = true;
      return;
    }

    if (fish && !voice) {
      setStatus('Falta o ID da voz do Fish Audio. Cole o ID ou apague a chave de voz.', 'err');
      resultEl.hidden = true;
      return;
    }

    if (voice && !fish) {
      setStatus('Falta a chave do Fish Audio. Cole a chave ou apague o ID da voz.', 'err');
      resultEl.hidden = true;
      return;
    }

    var payload = {};
    if (groq) {
      payload.g = groq;
    }
    if (fish) {
      payload.f = fish;
      payload.v = voice;
    }

    codeEl.value = makeCode(payload);
    resultEl.hidden = false;

    if (groq && fish) {
      setStatus('Código gerado com conversa e voz.', 'ok');
    } else if (groq) {
      setStatus('Código gerado só com a conversa.', 'ok');
    } else {
      setStatus('Código gerado só com a voz.', 'ok');
    }
  }

  function copy() {
    var code = codeEl.value;
    if (!code) {
      return;
    }
    try {
      navigator.clipboard
        .writeText(code)
        .then(function () {
          setStatus('Código copiado.', 'ok');
        })
        .catch(function () {
          selectCode();
        });
    } catch (err) {
      selectCode();
    }
  }

  function selectCode() {
    codeEl.focus();
    codeEl.select();
    setStatus('Código selecionado. Use copiar do seu teclado.', 'err');
  }

  generateBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', copy);
})();
