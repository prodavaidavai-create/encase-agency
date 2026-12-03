/* ENCASE · типографика: никаких «висячих» коротких слов в конце строки.
   После любого слова из 1–3 букв (предлоги, союзы, частицы, местоимения: в, с, на, за, для, и, а, но, вы, что, как…)
   и после чисел ставится неразрывный пробел — короткое слово переносится вместе со следующим.
   Тире не отрывается от слова перед ним. Работает для всего текста страницы, в том числе для текста,
   который скрипты добавляют позже (карточки, форма, меню, английская версия). */
(() => {
  if (/[?&]notypo\b/.test(location.search)) return;   // ?notypo — страница без правки (для проверки)
  const NB = ' ';
  const W = 'A-Za-zА-Яа-яЁё';
  // короткое слово (или число) + пробел → неразрывный пробел; повторяем, чтобы цепочки «и в», «а не» тоже склеились
  const SHORT = new RegExp(`(^|[\\s${NB}(«„"'—–\\-/])([${W}]{1,3}|\\d+[.,]?\\d*)[ ]+(?=[^\\s])`, 'g');
  const DASH = /[ ]+([—–])(?=\s)/g;                 // «слово —» : тире остаётся на строке со словом
  const fix = s => {
    let prev, out = s;
    do { prev = out; out = out.replace(SHORT, (m, a, w) => a + w + NB); } while (out !== prev);
    return out.replace(DASH, NB + '$1');
  };
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE)$/;
  const textNode = n => {
    const p = n.parentNode; if (!p || SKIP.test(p.nodeName)) return;
    const v = n.nodeValue; if (!v || v.indexOf(' ') < 0) return;
    const f = fix(v); if (f !== v) n.nodeValue = f;
  };
  const walk = root => {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 || SKIP.test(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) textNode(n);
  };
  const run = () => {
    walk(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') textNode(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
})();
