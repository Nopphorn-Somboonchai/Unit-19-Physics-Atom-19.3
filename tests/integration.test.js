/**
 * @file integration.test.js
 * @description Static integration checks for the 19.3 project (no browser needed):
 *  - Domain-Centric Architecture: layers import only downwards; physics/application have no
 *    DOM / Canvas / localStorage / network / KaTeX code.
 *  - Every relative import resolves to an existing file that exports the imported name.
 *  - No executable Unit 19.2 residue (u19_2_ keys, photoelectric/quiz/exam/simulator code).
 *  - index.html: unique ids, handler arguments valid, ARIA references resolve, worked-example
 *    placeholders exist, PART A–D content present, unavailable features clearly marked.
 *  - Dependency freeze: package.json adds nothing beyond the approved 19.2 set.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run, assert } from './helpers/harness.js';
import { APP_CONFIG, ASSESSMENT_SETTINGS, STORAGE_NAMESPACE } from '../src/shared/config.js';
import { SECTION_IDS, LEARN_TAB_IDS } from '../src/adapters/ui/tab-navigator.js';
import { listWorkedExampleIds } from '../src/application/worked-examples.js';
import { EXPLORER_DEFAULT_SPEED, sliderFractionFromSpeed } from '../src/application/de-broglie-explorer.js';
import { VOLTAGE_RANGE, ANGLE_RANGE } from '../src/application/davisson-germer-explorer.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const read = (path) => readFileSync(path, 'utf8');

function listJsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listJsFiles(full) : full.endsWith('.js') ? [full] : [];
  });
}

/** Remove block comments and whole-line `//` comments so prose cannot trigger code checks. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const sourceFiles = listJsFiles(SRC);
const layerOf = (file) => relative(SRC, file).split(sep)[0];
const html = read(join(ROOT, 'index.html'));

/** Parse `import ... from '<spec>'` statements (static imports only). */
function parseImports(source) {
  const imports = [];
  const pattern = /import\s+(?:([\w*\s{},]+?)\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const names = match[1]
      ? [...match[1].matchAll(/\b([A-Za-z_$][\w$]*)\b(?:\s+as\s+[\w$]+)?/g)]
          .map((m) => m[1])
          .filter((n) => n !== 'as')
      : [];
    imports.push({ spec: match[2], names, clause: match[1] ?? '' });
  }
  return imports;
}

function exportedNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/export\s+(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    m[1].split(',').forEach((part) => names.add(part.trim().split(/\s+as\s+/).pop()));
  }
  return names;
}

const ALLOWED_LAYER_IMPORTS = {
  shared: [],
  physics: ['shared', 'physics'],
  utils: ['shared', 'utils'],
  application: ['shared', 'physics', 'utils', 'application'],
  adapters: ['shared', 'physics', 'utils', 'application', 'adapters'],
  'main.js': ['shared', 'physics', 'utils', 'application', 'adapters']
};

function idsIn(markup) {
  return [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

function sectionMarkup(id) {
  const start = html.indexOf(`<section id="${id}"`);
  assert.ok(start >= 0, `section ${id} exists`);
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
}

function panelMarkup(id) {
  const start = html.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `panel ${id} exists`);
  const afterTag = html.indexOf('>', start) + 1;
  const candidates = [
    html.indexOf('<div id="learn-tab-', afterTag), // next panel
    html.indexOf('<!-- References -->', afterTag), // references block after the last panel
    html.indexOf('</section>', afterTag)
  ].filter((index) => index > 0);
  return html.slice(start, Math.min(...candidates));
}

await run('Architecture — layering and purity', {
  'source tree has the expected layers and no leftover 19.2 modules'() {
    const layers = new Set(sourceFiles.map(layerOf));
    for (const layer of ['shared', 'physics', 'utils', 'application', 'adapters', 'main.js']) {
      assert.ok(layers.has(layer), `layer ${layer} present`);
    }
    const leftover = sourceFiles
      .map((f) => relative(SRC, f))
      .filter((rel) => /(^|[\\/])(quiz|exam|simulator)[\w-]*(\.js|[\\/])/.test(rel) || /(^|[\\/])(random|validation)\.js$/.test(rel));
    assert.deepEqual(leftover, [], '19.2 quiz/exam/simulator/random/validation modules must be removed from src/');
  },
  'imports only point downwards through the layers'() {
    for (const file of sourceFiles) {
      const layer = layerOf(file);
      const allowed = ALLOWED_LAYER_IMPORTS[layer];
      assert.ok(allowed, `unknown layer for ${relative(ROOT, file)}`);
      for (const { spec } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = layerOf(resolve(dirname(file), spec));
        assert.ok(
          allowed.includes(target),
          `${relative(ROOT, file)} (${layer}) must not import from ${target} via "${spec}"`
        );
      }
    }
  },
  'physics, application, utils and shared contain no DOM / Canvas / storage / network / KaTeX code'() {
    const forbidden = [
      /\bdocument\b/, /\bwindow\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\b/,
      /\bCanvas\w*/, /\bgetContext\b/, /\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bkatex\b/i,
      /\binnerHTML\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bMath\.random\b/, /\bDate\.now\b/
    ];
    for (const file of sourceFiles.filter((f) => ['physics', 'application', 'utils', 'shared'].includes(layerOf(f)))) {
      const code = stripComments(read(file));
      for (const pattern of forbidden) {
        assert.doesNotMatch(code, pattern, `${relative(ROOT, file)} must not use ${pattern}`);
      }
    }
  },
  'every relative import resolves and every imported name is exported'() {
    for (const file of sourceFiles) {
      for (const { spec, names, clause } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(dirname(file), spec);
        assert.ok(existsSync(target), `${relative(ROOT, file)}: import "${spec}" does not resolve`);
        if (clause.includes('{')) {
          const exported = exportedNames(read(target));
          const braces = clause.slice(clause.indexOf('{') + 1, clause.indexOf('}'));
          for (const raw of braces.split(',').map((s) => s.trim()).filter(Boolean)) {
            const name = raw.split(/\s+as\s+/)[0];
            assert.ok(exported.has(name), `${relative(ROOT, file)}: "${name}" is not exported by ${spec}`);
          }
        }
        assert.ok(Array.isArray(names));
      }
    }
  },
  'no source file is orphaned: every module is reachable from src/main.js'() {
    const seen = new Set();
    const visit = (file) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const { spec } of parseImports(read(file))) {
        if (spec.startsWith('.')) visit(resolve(dirname(file), spec));
      }
    };
    visit(join(SRC, 'main.js'));
    // Kept on purpose and documented in PROJECT_STATE.md: photon.js is a tested domain module backing
    // the photon E = hf / p = h/λ statements in PART A (not imported by the UI). canvas-renderer.js
    // (SIM01, P02) and the storage adapter (EXAM01, P03) are no longer reserved: both are in use, so
    // they must be reachable from main.js like everything else.
    const reserved = new Set([join(SRC, 'physics', 'photon.js')]);
    for (const file of sourceFiles) {
      if (reserved.has(file)) continue;
      assert.ok(seen.has(file), `${relative(ROOT, file)} is not imported by anything`);
    }
  }
});

await run('Unit 19.2 residue — nothing executable carried over', {
  'no u19_2_ key or 19.2-only identifier remains in source code'() {
    const stale = [
      /u19_2_/, /photoelectric/i, /photocell/i, /stopping\s*potential/i, /work\s*function/i,
      /QuizEngine/, /ExamEngine/, /simulator/i, /roll\s*number/i, /ekf/i
    ];
    for (const file of sourceFiles) {
      const code = stripComments(read(file));
      for (const pattern of stale) {
        // config.js reserves the P03 roll-number range; every other file must be free of it.
        if (pattern.source === 'roll\\s*number' && file.endsWith('config.js')) continue;
        assert.doesNotMatch(code, pattern, `${relative(ROOT, file)} still contains ${pattern}`);
      }
    }
  },
  'index.html has no 19.2 storage keys, quiz/exam engines or Firebase/auth'() {
    assert.doesNotMatch(html, /u19_2_/);
    assert.doesNotMatch(html, /firebase|cloud\s*functions|signInWith|getAuth/i);
    // Canvases live ONLY inside #sec-simulations (P02); text fields, sliders and radios live ONLY
    // inside #sec-simulations (P02), #sec-practice and #sec-exam (P03).
    const outsideSimulations = html.replace(sectionMarkup('sec-simulations'), '');
    assert.doesNotMatch(outsideSimulations, /<canvas\b/i, 'the only canvases on the page are SIM01, SIM02 and INFO01');
    const outsideInteractive = ['sec-simulations', 'sec-practice', 'sec-exam']
      .reduce((rest, id) => rest.replace(sectionMarkup(id), ''), html);
    assert.doesNotMatch(outsideInteractive, /<form\b|<input\b|<textarea\b|<select\b/i, 'inputs only in the simulation, practice and exam sections');
    assert.doesNotMatch(html, /<form\b|<textarea\b|<select\b/i, 'no form, textarea or select anywhere: fields are plain inputs handled by the adapters');
    assert.doesNotMatch(html, /real-?test/i, 'Real-Test questions are not part of this project');
  },
  'index.html loads only local scripts (no CDN JavaScript)'() {
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(scripts.length >= 3);
    for (const src of scripts) {
      assert.ok(src.startsWith('./'), `script "${src}" must be a local file`);
    }
    assert.ok(scripts.includes('./dist/bundle.js'));
    assert.ok(scripts.some((s) => s.includes('vendor/katex/katex.min.js')));
  }
});

await run('Project identity', {
  'config, package.json and page identify Unit 19.3'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.equal(pkg.name, 'unit-19-physics-atom-19.3');
    assert.equal(APP_CONFIG.projectName, 'Unit-19-Physics-Atom-19.3');
    assert.equal(APP_CONFIG.sectionNumber, '19.3');
    assert.equal(APP_CONFIG.standardVersion, 'v1.13.0');
    assert.equal(STORAGE_NAMESPACE, 'u19_3_');
    assert.match(html, /<title>[^<]*19\.3[^<]*<\/title>/);
    assert.doesNotMatch(html, /<title>[^<]*19\.2/);
    assert.match(html, /ทวิภาวะของคลื่นและอนุภาค/);
    assert.ok(!JSON.stringify(pkg).includes('photoelectric'));
  },
  'course metadata (Owner-confirmed D06): semester 2 and course code ว33206 agree across page, config and README'() {
    assert.equal(APP_CONFIG.courseCode, 'ว33206');
    assert.match(html, /ว33206 ฟิสิกส์ 6 \| ภาคเรียนที่ 2/);
    assert.match(html, /รายวิชา ฟิสิกส์ 6 รหัสวิชา ว33206/);
    assert.match(read(join(ROOT, 'README.md')), /ว33206[^\n]*ภาคเรียนที่ 2/);
    assert.doesNotMatch(html, /ภาคเรียนที่ 1/);
  },
  'dependency freeze: no dependency beyond the approved 19.2 set'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@tailwindcss/cli', 'katex', 'tailwindcss']);
    assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['@e2e-dev/web', 'e2e', 'esbuild']);
  },
  'every file named in the npm test script exists'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    const files = [...pkg.scripts.test.matchAll(/node\s+(\S+)/g)].map((m) => m[1]);
    assert.ok(files.length >= 4);
    for (const file of files) assert.ok(existsSync(join(ROOT, file)), `${file} listed in npm test must exist`);
  },
  'feature flags: learning (P01), simulations (P02), practice and exam (P03) are all available'() {
    assert.deepEqual({ ...APP_CONFIG.features.learning }, { available: true, phase: 'P01' });
    assert.deepEqual({ ...APP_CONFIG.features.simulations }, { available: true, phase: 'P02' });
    assert.deepEqual({ ...APP_CONFIG.features.practice }, { available: true, phase: 'P03' });
    assert.deepEqual({ ...APP_CONFIG.features.exam }, { available: true, phase: 'P03' });
    assert.ok(Object.isFrozen(APP_CONFIG.features));
  },
  'P03 baseline values in the config match the directive (20 practice questions, 5 exam questions, 10 points, 15 minutes, pass 60%, ±3%)'() {
    assert.equal(APP_CONFIG.minRollNumber, 1);
    assert.equal(APP_CONFIG.maxRollNumber, 40);
    assert.equal(APP_CONFIG.numericAnswerTolerance, 0.03);
    assert.deepEqual(
      { ...APP_CONFIG.exam },
      { durationMinutes: 15, totalQuestions: 5, maxScore: 10, scorePerQuestion: 2, passingScore: 6, tolerancePercent: 3.0 }
    );
    assert.equal(ASSESSMENT_SETTINGS.practiceQuestionCount, 20);
    assert.equal(ASSESSMENT_SETTINGS.practiceCategories, 3);
    assert.equal(ASSESSMENT_SETTINGS.examConceptQuestions + ASSESSMENT_SETTINGS.examCalculationQuestions, APP_CONFIG.exam.totalQuestions);
    assert.ok(Object.isFrozen(ASSESSMENT_SETTINGS));
  }
});

await run('index.html — structure, handlers and accessibility', {
  'ids are unique'() {
    const ids = idsIn(html);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual([...new Set(duplicates)], [], 'duplicate ids found');
  },
  'a section with a focusable h2 exists for every navigation target'() {
    assert.deepEqual([...SECTION_IDS], ['home', 'learn', 'simulations', 'practice', 'exam']);
    for (const id of SECTION_IDS) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `sec-${id} needs <h2 tabindex="-1">`);
    }
  },
  'tabs and panels pair up with matching ARIA references'() {
    assert.deepEqual([...LEARN_TAB_IDS], ['part-a', 'part-b', 'part-c', 'part-d']);
    for (const key of LEARN_TAB_IDS) {
      const tab = html.match(new RegExp(`<button[^>]*id="btn-tab-${key}"[^>]*>`));
      assert.ok(tab, `tab button btn-tab-${key}`);
      assert.match(tab[0], /role="tab"/);
      assert.match(tab[0], new RegExp(`aria-controls="learn-tab-${key}"`));
      assert.match(tab[0], /aria-selected="(true|false)"/);
      const panel = html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`));
      assert.ok(panel, `panel learn-tab-${key}`);
      assert.match(panel[0], /role="tabpanel"/);
      assert.match(panel[0], new RegExp(`aria-labelledby="btn-tab-${key}"`));
    }
    assert.match(html, /role="tablist"/);
  },
  'initial state shows PART A only (selected tab matches visible panel)'() {
    assert.match(html.match(/<button[^>]*id="btn-tab-part-a"[^>]*>/)[0], /aria-selected="true"/);
    assert.doesNotMatch(html.match(/<div[^>]*id="learn-tab-part-a"[^>]*>/)[0], /\bhidden\b/);
    for (const key of ['part-b', 'part-c', 'part-d']) {
      assert.match(html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`))[0], /\bhidden\b/);
    }
  },
  'inline handlers call registered functions with valid arguments'() {
    const registered = new Set(['showSection', 'switchLearnTab', 'openLearnPart', 'toggleMobileMenu']);
    const handlers = [...html.matchAll(/onclick="(\w+)\(([^)]*)\)"/g)];
    assert.ok(handlers.length > 15);
    for (const [, fn, rawArg] of handlers) {
      assert.ok(registered.has(fn), `onclick calls unregistered function ${fn}`);
      const arg = rawArg.replace(/['"]/g, '');
      if (fn === 'showSection') assert.ok(SECTION_IDS.includes(arg), `showSection('${arg}') is not a section`);
      if (fn === 'switchLearnTab' || fn === 'openLearnPart') {
        assert.ok(LEARN_TAB_IDS.includes(arg), `${fn}('${arg}') is not a tab`);
      }
    }
  },
  'data-nav-target values, aria-controls and aria-labelledby all resolve'() {
    const ids = new Set(idsIn(html));
    for (const [, target] of html.matchAll(/data-nav-target="([^"]+)"/g)) {
      assert.ok(SECTION_IDS.includes(target), `data-nav-target="${target}" is not a section`);
    }
    for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
      assert.ok(ids.has(ref), `ARIA reference "${ref}" has no matching id`);
    }
  },
  'header buttons that previously clashed in 19.2 now have unique ids'() {
    assert.equal((html.match(/id="btn-header-home"/g) ?? []).length, 1);
    assert.equal((html.match(/id="btn-mobile-home"/g) ?? []).length, 1);
    assert.match(html, /id="btn-mobile-menu"[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/);
  },
  'skip link, main landmark, lang and viewport are present'() {
    assert.match(html, /<html lang="th">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /<a href="#main-content" class="skip-link">/);
    assert.match(html, /<main id="main-content"/);
  },
  'skip link does not rely on sr-only (Font Awesome CDN ships an unlayered .sr-only that defeats focus:not-sr-only)'() {
    const skipLink = html.match(/<a href="#main-content"[^>]*>/)[0];
    assert.doesNotMatch(skipLink, /sr-only/);
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\.skip-link\s*\{[^}]*position:\s*absolute/);
    assert.match(css, /\.skip-link:focus\s*\{[^}]*top:\s*0\.5rem/);
  },
  'sideways-scrolling equations and tables are keyboard-reachable only while they overflow (STB-04)'() {
    const adapterPath = join(SRC, 'adapters', 'ui', 'scroll-regions.js');
    assert.ok(existsSync(adapterPath), 'scroll-regions adapter exists in the UI adapter layer');
    const adapter = stripComments(read(adapterPath));
    // Targets both kinds of scroller found in the page, gives a name + role, and is conditional on overflow.
    assert.match(adapter, /\.overflow-x-auto,\s*\.katex-display/);
    assert.match(adapter, /setAttribute\('tabindex',\s*'0'\)/);
    assert.match(adapter, /setAttribute\('role',\s*role\)/);
    assert.match(adapter, /setAttribute\('aria-label',\s*label\)/);
    assert.match(adapter, /scrollWidth\s*-\s*element\.clientWidth\s*>/);
    assert.match(adapter, /removeAttribute\('tabindex'\)/, 'access is removed again when content stops overflowing');
    // Must not observe the attributes it writes (no self-triggering loop).
    assert.match(adapter, /attributeFilter:\s*\['class',\s*'hidden'\]/);
    // Wired from the composition root; the page itself carries no permanent tab stop on scroll wrappers.
    assert.match(stripComments(read(join(SRC, 'main.js'))), /ScrollRegionsAdapter\.init\(\)/);
    assert.doesNotMatch(html, /overflow-x-auto[^"]*"[^>]*tabindex/);
    // Visible focus indicator that is not clipped by an overflow ancestor.
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\[data-scroll-region\]:focus-visible\s*\{[^}]*outline:\s*3px solid[^}]*outline-offset:\s*-3px/);
  },
  'every image-like SVG with meaning has a text alternative and icons are hidden from AT'() {
    for (const svg of html.matchAll(/<svg\b[^>]*>/g)) {
      const tag = svg[0];
      assert.ok(/role="img"/.test(tag) || /aria-hidden="true"/.test(tag), `svg without role/aria-hidden: ${tag.slice(0, 80)}`);
      if (/role="img"/.test(tag)) assert.match(tag, /aria-label="[^"]{10,}"/);
    }
    for (const icon of html.matchAll(/<i class="fa-[^"]*"([^>]*)>/g)) {
      assert.match(icon[1], /aria-hidden="true"/, 'decorative Font Awesome icon needs aria-hidden');
    }
  },
  'data tables have captions and scoped header cells'() {
    const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
    assert.ok(tables.length >= 3);
    for (const table of tables) {
      assert.match(table, /<caption\b/);
      assert.match(table, /<th scope="col"/);
    }
  }
});

await run('index.html — learning content (PART A–D)', {
  'every worked-example placeholder maps to a registered example and each example is used'() {
    const used = [...html.matchAll(/data-worked-example="([^"]+)"/g)].map((m) => m[1]);
    const registered = listWorkedExampleIds();
    for (const id of used) assert.ok(registered.includes(id), `placeholder "${id}" is not a registered example`);
    for (const id of registered) assert.ok(used.includes(id), `example "${id}" is never displayed`);
    assert.equal(new Set(used).size, used.length, 'each example placed once');
    assert.equal((html.match(/data-wavelength-scale/g) ?? []).length, 1);
  },
  'examples sit in the right parts: PART B has 4, PART D has the microscope example'() {
    const partB = panelMarkup('learn-tab-part-b');
    for (const id of ['proton', 'race-car', 'ball', 'electron-54v']) assert.match(partB, new RegExp(`data-worked-example="${id}"`));
    const partD = panelMarkup('learn-tab-part-d');
    assert.match(partD, /data-worked-example="electron-microscope-10kv"/);
    // The long example lives below the card grid; inside a card it stretched its neighbour into a tall empty box.
    for (const article of partD.matchAll(/<article\b[\s\S]*?<\/article>/g)) {
      assert.doesNotMatch(article[0], /data-worked-example/, 'worked example must not sit inside a PART D card');
    }
  },
  'both developer-added electron examples are attributed where they appear, not only in the references (Owner-approved D02)'() {
    const partB = panelMarkup('learn-tab-part-b');
    const note54 = partB.indexOf('ตัวอย่างที่ 4 เป็นตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น');
    assert.ok(note54 >= 0, 'PART B says example 4 (54 V) is a developer-added example');
    assert.ok(note54 < partB.indexOf('data-worked-example="electron-54v"'), 'the 54 V note comes before the example');
    const partD = panelMarkup('learn-tab-part-d');
    const note10k = partD.indexOf('ตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น (ไม่ได้มาจากแบบฝึกหัดในหนังสือเรียน)');
    assert.ok(note10k >= 0, 'PART D says the 10 kV example is developer-added and not a textbook exercise');
    assert.ok(note10k < partD.indexOf('data-worked-example="electron-microscope-10kv"'), 'the 10 kV note comes before the example');
  },
  'PART A covers matter, molecules, atoms, history, 19.1/19.2 recap and the bridge to PART B'() {
    const a = panelMarkup('learn-tab-part-a');
    for (const text of ['สสาร', 'โมเลกุล', 'อะตอม', 'อนุภาค', 'ความเป็นมา', 'ทบทวน', 'ดอลตัน', 'ทอมสัน', 'รัทเทอร์ฟอร์ด', 'โบร์', 'โฟโตอิเล็กทริก']) {
      assert.ok(a.includes(text), `PART A should mention "${text}"`);
    }
    assert.match(a, /openLearnPart\('part-b'\)/);
  },
  'PART B states the hypothesis, formulas, units, limits, examples, Davisson–Germer intro and misconceptions'() {
    const b = panelMarkup('learn-tab-part-b');
    for (const text of ['สมมติฐานของเดอบรอยล์', '\\lambda = \\dfrac{h}{p}', '\\lambda = \\dfrac{h}{mv}', 'ตรวจสอบหน่วย',
      'ขอบเขตและข้อจำกัด', 'ชวนคิด', 'Davisson', 'ความเข้าใจคลาดเคลื่อน', 'p = 0']) {
      assert.ok(b.includes(text), `PART B should contain "${text}"`);
    }
    assert.equal((b.match(/ความเข้าใจคลาดเคลื่อน<\/div>/g) ?? []).length, 4, 'four PART B misconception pairs');
  },
  'ชวนคิด restates textbook p.96 with the masses the textbook itself gives (9.11e-31 kg, 1.67e-27 kg)'() {
    const b = panelMarkup('learn-tab-part-b');
    const start = b.search(/ชวนคิด\s*<\/h3>/);
    assert.ok(start >= 0, 'ชวนคิด block exists');
    const prompt = b.slice(start, b.indexOf('<details', start));
    assert.ok(prompt.includes('m_e = 9.11 \\times 10^{-31}'), 'electron mass as stated in the textbook problem');
    assert.ok(prompt.includes('m_p = 1.67 \\times 10^{-27}'), 'proton mass as stated in the textbook problem');
    assert.ok(!prompt.includes('9.109'), 'the 19.2 rounding must not be substituted into a textbook-stated problem');
  },
  'PART B does not present relativistic mechanics as a lesson'() {
    const b = panelMarkup('learn-tab-part-b');
    assert.match(b, /นอกขอบเขตของบทเรียน/);
    assert.doesNotMatch(b, /\\gamma|Lorentz|ลอเรนซ์/);
  },
  'PART C covers duality, light and matter evidence, interference, quantum mechanics, measurement and misconceptions'() {
    const c = panelMarkup('learn-tab-part-c');
    for (const text of ['ทวิภาวะของคลื่นและอนุภาค', 'แสง', 'อิเล็กตรอน', 'นิวตรอน', 'การแทรกสอด', 'การเลี้ยวเบน',
      'กลศาสตร์ควอนตัม', 'กลุ่มหมอกอิเล็กตรอน', 'บทบาทของการทดลอง', 'ความเข้าใจคลาดเคลื่อน']) {
      assert.ok(c.includes(text), `PART C should contain "${text}"`);
    }
    assert.ok((c.match(/ความเข้าใจคลาดเคลื่อน<\/div>/g) ?? []).length >= 4);
  },
  'PART D covers all seven technologies, each with the four required explanations'() {
    const d = panelMarkup('learn-tab-part-d');
    const articles = [...d.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((m) => m[0]);
    assert.equal(articles.length, 7, 'seven technology articles');
    const expected = ['สมาร์ตโฟน', 'LED', 'เซลล์สุริยะ', 'กล้องจุลทรรศน์อิเล็กตรอน', 'เลเซอร์', 'ตัวนำยวดยิ่ง', 'สารสนเทศควอนตัม'];
    expected.forEach((name, i) => assert.ok(articles[i].includes(name), `article ${i + 1} is ${name}`));
    for (const [i, article] of articles.entries()) {
      for (const label of ['ทำอะไร', 'หลักฟิสิกส์', 'ฟิสิกส์อะตอม/ควอนตัมมีส่วนอย่างไร', 'ในชีวิตประจำวัน']) {
        assert.ok(article.includes(`<dt class="font-bold text-slate-800">${label}</dt>`), `article ${i + 1} lacks "${label}"`);
      }
      assert.equal((article.match(/<dd\b/g) ?? []).length, 4, `article ${i + 1} should have 4 answers`);
    }
  },
  'PART D says explicitly that not every technology uses the de Broglie wavelength'() {
    const d = panelMarkup('learn-tab-part-d');
    assert.match(d, /ไม่ได้ทำงานด้วยความยาวคลื่นเดอบรอยล์เหมือนกันทั้งหมด/);
    const table = d.match(/<table\b[\s\S]*?<\/table>/)[0];
    const direct = table.match(/<td class="p-3[^"]*">ใช่<\/td>/g) ?? table.match(/>ใช่</g) ?? [];
    assert.equal(direct.length, 1, 'exactly one technology (electron microscope) is marked as using de Broglie directly');
    const microscopeRow = table.match(/<tr[^>]*>(?:(?!<\/tr>)[\s\S])*กล้องจุลทรรศน์อิเล็กตรอน[\s\S]*?<\/tr>/)[0];
    assert.match(microscopeRow, />ใช่</);
  },
  'content honesty: no invented textbook exercises 5–6, no unsupported claims about quantum computing'() {
    // Provenance must be accurate: examples 1–3 are exercise items 1, 2 and 4; the electron examples are developer-added.
    assert.match(html, /ข้อ 1, 2 และ 4/);
    assert.match(html, /ไม่ได้มาจากหนังสือเรียน/);
    assert.doesNotMatch(html, /ข้อ 1–4/, 'item 3 (mosquito) is not displayed, so "items 1–4" would overstate coverage');
    assert.doesNotMatch(html, /ข้อ\s*5\s*[–-]\s*6|แบบฝึกหัด\s*19\.3\s*ข้อ\s*[56]\b/);
    assert.match(html, /ไม่ได้เร็วขึ้นในทุกงาน/);
    assert.match(html, /ขั้นวิจัยและพัฒนา/);
  },
  'sources are disclosed and PART D is declared as newly written'() {
    assert.match(html, /แหล่งอ้างอิงของเนื้อหา/);
    assert.match(html, /เขียนขึ้นใหม่/);
  }
});

await run('index.html — practice and exam sections (P03)', {
  'Practice and Exam sections are available, announce nothing as coming soon and offer a way back'() {
    for (const id of ['practice', 'exam']) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, new RegExp(`^<section id="sec-${id}" data-availability="available"`));
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `${id} has a focusable heading`);
      assert.doesNotMatch(section, /data-availability="unavailable"|เร็ว ๆ นี้|ยังไม่เปิดให้ใช้งาน/);
      assert.doesNotMatch(section, /<canvas|<form|<select|<textarea|<script|innerHTML/i);
      assert.match(section, /showSection\('home'\)/, `${id} offers a way back to the home page`);
    }
    assert.match(sectionMarkup('sec-practice'), /showSection\('learn'\)/, 'practice links back to the lesson');
  },
  'home cards and mobile menu: all four destinations are available (no "coming soon")'() {
    const cards = [...html.matchAll(/<button[^>]*data-nav-card="(\w+)"[^>]*data-availability="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(cards.map((c) => c[1]), ['learn', 'simulations', 'practice', 'exam']);
    assert.deepEqual(cards.map((c) => c[2]), ['available', 'available', 'available', 'available']);
    assert.doesNotMatch(html, /เร็ว ๆ นี้/, 'no coming-soon text is left anywhere on the page');
    const menu = html.slice(html.indexOf('<nav id="mobile-menu"'), html.indexOf('</nav>', html.indexOf('<nav id="mobile-menu"')));
    for (const target of ['learn', 'simulations', 'practice', 'exam']) {
      assert.match(menu, new RegExp(`data-nav-target="${target}"`), `mobile menu offers ${target}`);
    }
  },
  'every element the PRA01 and EXAM01 adapters look up exists in the page'() {
    const ids = new Set(idsIn(html));
    for (const file of ['practice-ui.js', 'timed-assessment-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/\bq\('#([\w-]+)'\)/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 12, `${file} looks up its elements through q()`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
    const practiceModes = [...sectionMarkup('sec-practice').matchAll(/<input type="radio" name="practice-mode" value="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(practiceModes, ['standard', 'random'], 'Standard Mode and Random Mode are both offered');
  },
  'the page ships no answers, names or scores: results are filled in by the adapters only'() {
    const practice = sectionMarkup('sec-practice');
    const exam = sectionMarkup('sec-exam');
    for (const id of ['practice-question', 'practice-navigator']) {
      assert.match(practice, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    for (const id of ['exam-question', 'exam-navigator', 'exam-result-summary']) {
      assert.match(exam, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    assert.match(exam, /<ol id="exam-result-review"[^>]*><\/ol>/);
    for (const field of ['exam-name', 'exam-class', 'exam-number', 'practice-number']) {
      const input = html.match(new RegExp(`<input id="${field}"[^>]*>`))[0];
      assert.doesNotMatch(input, /\svalue=/, `${field} is not pre-filled`);
      assert.match(input, /\bmaxlength="\d+"/, `${field} has a length limit`);
      assert.match(input, /autocomplete="off"/, `${field} is not auto-completed by the browser`);
    }
    assert.doesNotMatch(practice + exam, /7\.94|1\.22|5\.10|0\.167|50\.9|คะแนนที่ได้/, 'no worked answers or scores in the static markup');
  },
  'EXAM01 start screen: warning panel, then identity fields, then back and start buttons; rules come from EXAM_RULES'() {
    const exam = sectionMarkup('sec-exam');
    const start = exam.slice(exam.indexOf('id="exam-start-view"'), exam.indexOf('id="exam-running-view"'));
    const order = [start.indexOf('อ่านก่อนเริ่มสอบ'), start.indexOf('id="exam-name"'), start.indexOf('id="exam-number"'), start.indexOf('id="exam-start"')];
    assert.ok(order.every((index) => index >= 0), 'warning panel, name, number and start button all exist');
    assert.deepEqual([...order].sort((a, b) => a - b), order, 'warning panel, identity fields, start button in that order');
    assert.ok(start.indexOf("showSection('home')") < start.indexOf('id="exam-start"'), 'the back button comes before the start button');
    for (const [, key] of start.matchAll(/data-exam-rule="(\w+)"/g)) {
      assert.match(start, new RegExp(`<strong data-exam-rule="${key}"></strong>`), `${key} is filled in by the adapter, not hard-coded`);
    }
    for (const key of ['questionCount', 'totalScore', 'durationMinutes', 'passingScore', 'tolerancePercent']) {
      assert.match(start, new RegExp(`data-exam-rule="${key}"`), `the start screen states ${key}`);
    }
    assert.match(start, /Local Storage/, 'the privacy note says results stay in this browser');
  },
  'PART B introduces the Davisson–Germer experiment and links to the INFO01 infographic (no canvas of its own, no "coming soon")'() {
    const b = panelMarkup('learn-tab-part-b');
    assert.match(b, /อินโฟกราฟิกการทดลอง Davisson–Germer/);
    assert.match(b, /data-link="info01"[^]*?showSection\('simulations'\)/, 'a button that opens the Simulations page');
    assert.doesNotMatch(b, /data-availability="unavailable"/, 'nothing in PART B is announced as coming soon any more');
    assert.doesNotMatch(b, /<canvas|<svg[^>]*davisson/i);
  },
  'the exam asks for the minimum identity only: name, class, student number (no student ID, email, phone or birth date)'() {
    const exam = sectionMarkup('sec-exam');
    const fields = [...exam.matchAll(/<input id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(fields, ['exam-name', 'exam-class', 'exam-number']);
    assert.doesNotMatch(html, /รหัสนักเรียน|เลขประจำตัว|อีเมล|เบอร์โทร|วันเกิด|type="email"|type="tel"|type="date"/);
  }
});

await run('index.html and adapters — SIM01 De Broglie Explorer (P02)', {
  'the Simulations section is available, holds SIM01, SIM02 and INFO01, and announces nothing as coming soon'() {
    const section = sectionMarkup('sec-simulations');
    assert.match(section, /^<section id="sec-simulations" data-availability="available"/);
    assert.match(section, /<h2\b[^>]*tabindex="-1"/);
    assert.match(section, /showSection\('home'\)/, 'a way back to the home page');
    assert.match(section, /openLearnPart\('part-b'\)/, 'a link to the theory (PART B)');
    assert.equal((section.match(/<canvas\b/g) ?? []).length, 3, 'SIM01, SIM02 and INFO01 each have one canvas');
    for (const id of ['sim01', 'sim02', 'info01']) {
      assert.match(section, new RegExp(`<div id="${id}"`), `${id} is on the page`);
    }
    assert.doesNotMatch(section, /data-availability="unavailable"/, 'every item on the Simulations page is available');
    assert.doesNotMatch(section, /เร็ว ๆ นี้/, 'no "coming soon" text is left on the Simulations page');
  },
  'SIM01 has every control and readout the adapter binds, with accessible names and descriptions'() {
    const section = sectionMarkup('sec-simulations');
    const ids = new Set(idsIn(html));
    for (const id of [
      'sim01', 'sim01-canvas', 'sim01-speed-slider', 'sim01-speed-input', 'sim01-speed-error', 'sim01-reset',
      'sim01-speed-label', 'sim01-slider-hint', 'sim01-speed-range', 'sim01-status-label', 'sim01-note',
      'sim01-note-icon', 'sim01-note-text', 'sim01-summary'
    ]) {
      assert.ok(ids.has(id), `#${id} must exist (de-broglie-explorer-ui.js binds it)`);
    }
    for (const quantity of ['mass', 'speed', 'momentum', 'wavelength']) {
      assert.match(section, new RegExp(`data-sim01-value="${quantity}"`), `${quantity} readout value`);
      assert.match(section, new RegExp(`data-sim01-unit="${quantity}"`), `${quantity} readout unit`);
    }
    assert.match(section, /<label for="sim01-speed-slider"/);
    assert.match(section, /<label for="sim01-speed-input"/);
    assert.match(section, /<canvas id="sim01-canvas" role="img" aria-label="[^"]+"/);
    assert.match(section, /id="sim01-speed-error" role="alert"/);
    assert.match(section, /id="sim01-summary" role="status"/);

    const field = section.match(/<input type="text" id="sim01-speed-input"[^>]*>/)[0];
    assert.match(field, /inputmode="decimal"/);
    for (const ref of field.match(/aria-describedby="([^"]+)"/)[1].split(' ')) {
      assert.ok(ids.has(ref), `aria-describedby="${ref}" must resolve`);
    }
    const slider = section.match(/<input type="range" id="sim01-speed-slider"[^>]*>/)[0];
    assert.match(slider, /aria-describedby="sim01-slider-hint"/);
  },
  'the slider markup agrees with the application layer (position resolution and default)'() {
    const slider = sectionMarkup('sec-simulations').match(/<input type="range" id="sim01-speed-slider"[^>]*>/)[0];
    assert.match(slider, /min="0"/);
    assert.match(slider, /max="1000"/);
    assert.match(slider, /step="1"/);
    const defaultPosition = Math.round(sliderFractionFromSpeed(EXPLORER_DEFAULT_SPEED) * 1000);
    assert.match(slider, new RegExp(`value="${defaultPosition}"`), `default slider position must be ${defaultPosition}`);
  },
  'the page keeps the non-relativistic limits and the "not to scale" notice visible'() {
    const section = sectionMarkup('sec-simulations');
    assert.match(section, /ไม่สัมพัทธภาพ/);
    assert.match(section, /0\.14c/);
    assert.match(section, /0\.24c/);
    assert.match(section, /ไม่ตรงสเกลจริง/);
    assert.match(section, /data-sim01="speed-min"/);
    assert.match(section, /data-sim01="speed-max"/);
  },
  'SIM01 adapters build the DOM without innerHTML and use no storage, network, timers or eval'() {
    for (const file of ['adapters/ui/de-broglie-explorer-ui.js', 'adapters/canvas/de-broglie-plotter.js']) {
      const code = stripComments(read(join(SRC, file)));
      for (const pattern of [
        /\binnerHTML\b/, /\binsertAdjacentHTML\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bfetch\s*\(/,
        /\bXMLHttpRequest\b/, /\bsetInterval\b/, /\bsetTimeout\b/, /\brequestAnimationFrame\b/, /\beval\s*\(/
      ]) {
        assert.doesNotMatch(code, pattern, `${file} must not use ${pattern}`);
      }
    }
  }
});

await run('index.html and adapters — SIM02 Wave–Particle Duality Explorer (P02)', {
  'SIM02 has every control and readout the adapter binds, with accessible names'() {
    const section = sectionMarkup('sec-simulations');
    const ids = new Set(idsIn(html));
    for (const id of ['sim02', 'sim02-canvas', 'sim02-start', 'sim02-pause', 'sim02-reset', 'sim02-status', 'sim02-description']) {
      assert.ok(ids.has(id), `#${id} must exist (double-slit-explorer-ui.js binds it)`);
    }
    for (const quantity of ['count', 'maxCount', 'speed', 'wavelength', 'slitSeparation', 'screenDistance', 'fringeSpacing']) {
      assert.match(section, new RegExp(`data-sim02-value="${quantity}"`), `${quantity} readout value`);
    }
    for (const quantity of ['count', 'speed', 'wavelength', 'slitSeparation', 'screenDistance', 'fringeSpacing']) {
      assert.match(section, new RegExp(`data-sim02-unit="${quantity}"`), `${quantity} readout unit`);
    }
    assert.match(section, /<canvas id="sim02-canvas" role="img" aria-label="[^"]+"/);
    assert.match(section, /id="sim02-description" role="status"/);
    for (const [id, word] of [['sim02-start', 'Start'], ['sim02-pause', 'Pause'], ['sim02-reset', 'Reset']]) {
      const button = section.match(new RegExp(`<button type="button" id="${id}"[^]*?</button>`))[0];
      assert.match(button, new RegExp(word), `${id} is labelled in text`);
    }
    assert.match(section.match(/<button type="button" id="sim02-pause"[^>]*>/)[0], /\sdisabled/, 'Pause starts disabled');
    assert.doesNotMatch(section.match(/<button type="button" id="sim02-start"[^>]*>/)[0], /\sdisabled(?!:)/, 'Start starts enabled');
  },
  'the page explains the physics: particle and wave behaviour, probability, Δy = λL/d and the limits'() {
    const section = sectionMarkup('sec-simulations');
    const sim02 = section.slice(section.indexOf('<div id="sim02"'));
    assert.match(sim02, /ทีละตัว/);
    assert.match(sim02, /ความเป็นคลื่น/);
    assert.match(sim02, /ความเป็นอนุภาค/);
    assert.match(sim02, /ความน่าจะเป็น/);
    assert.ok(sim02.includes('\\Delta y \\approx'), 'the fringe-spacing formula Δy ≈ λL/d is shown');
    assert.ok(sim02.includes('\\lambda L'));
    assert.ok(sim02.includes('d\\sin\\theta = m\\lambda'), 'the bright-fringe condition is shown');
    assert.match(sim02, /ไม่ตรงสเกลจริง/);
    assert.match(sim02, /จำลองด้วยคอมพิวเตอร์/);
    assert.match(sim02, /ไม่ได้วาดเส้นทางของอิเล็กตรอน/);
  },
  'SIM02 adapters build the DOM without innerHTML and use no storage, network, timers or eval; only the UI adapter animates'() {
    for (const file of ['adapters/ui/double-slit-explorer-ui.js', 'adapters/canvas/double-slit-plotter.js']) {
      const code = stripComments(read(join(SRC, file)));
      for (const pattern of [
        /\binnerHTML\b/, /\binsertAdjacentHTML\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bfetch\s*\(/,
        /\bXMLHttpRequest\b/, /\bsetInterval\b/, /\bsetTimeout\b/, /\beval\s*\(/
      ]) {
        assert.doesNotMatch(code, pattern, `${file} must not use ${pattern}`);
      }
    }
    const plotter = stripComments(read(join(SRC, 'adapters/canvas/double-slit-plotter.js')));
    assert.doesNotMatch(plotter, /\brequestAnimationFrame\b|\bMath\.random\b/, 'the plotter only draws a snapshot');
    const ui = stripComments(read(join(SRC, 'adapters/ui/double-slit-explorer-ui.js')));
    assert.match(ui, /cancelAnimationFrame/, 'the loop is stopped on Pause / Reset');
  },
  'SIM01 and SIM02 do not share ids'() {
    const all = idsIn(html);
    assert.equal(new Set(all).size, all.length, 'ids are unique');
  }
});

await run('index.html and adapters — INFO01 Davisson–Germer infographic (P02)', {
  'INFO01 has every control and readout the adapter binds, with accessible names'() {
    const section = sectionMarkup('sec-simulations');
    const ids = new Set(idsIn(html));
    for (const id of [
      'info01', 'info01-canvas', 'info01-voltage', 'info01-angle', 'info01-reset',
      'info01-voltage-label', 'info01-angle-label', 'info01-description'
    ]) {
      assert.ok(ids.has(id), `#${id} must exist (davisson-germer-ui.js binds it)`);
    }
    for (const quantity of [
      'voltage', 'kineticEnergyEv', 'kineticEnergy', 'momentum', 'wavelength', 'wavelengthMetres',
      'rowSpacing', 'firstOrderAngle', 'reading'
    ]) {
      assert.match(section, new RegExp(`data-info01-value="${quantity}"`), `${quantity} readout value`);
    }
    for (const quantity of ['voltage', 'kineticEnergyEv', 'kineticEnergy', 'momentum', 'wavelength', 'wavelengthMetres', 'rowSpacing', 'firstOrderAngle']) {
      assert.match(section, new RegExp(`data-info01-unit="${quantity}"`), `${quantity} readout unit`);
    }
    assert.match(section, /<canvas id="info01-canvas" role="img" aria-label="[^"]+"/);
    assert.match(section, /id="info01-description" role="status"/);
    for (const id of ['info01-voltage', 'info01-angle']) {
      assert.match(section, new RegExp(`<label for="${id}"`), `${id} has a visible label`);
      assert.match(section.match(new RegExp(`<input type="range" id="${id}"[^>]*>`))[0], /aria-describedby="[^"]+"/, `${id} is described`);
    }
    const reset = section.match(/<button type="button" id="info01-reset"[^]*?<\/button>/)[0];
    assert.match(reset, /Reset/, 'Reset is labelled in text');
  },
  'the slider defaults in the markup are the P01 case study (54 V) and the application defaults'() {
    const voltage = html.match(/<input type="range" id="info01-voltage"[^>]*>/)[0];
    const angle = html.match(/<input type="range" id="info01-angle"[^>]*>/)[0];
    assert.match(voltage, new RegExp(`min="${VOLTAGE_RANGE.min}" max="${VOLTAGE_RANGE.max}" step="${VOLTAGE_RANGE.step}" value="${VOLTAGE_RANGE.default}"`));
    assert.match(angle, new RegExp(`min="${ANGLE_RANGE.min}" max="${ANGLE_RANGE.max}" step="${ANGLE_RANGE.step}" value="${ANGLE_RANGE.default}"`));
    assert.equal(VOLTAGE_RANGE.default, 54);
  },
  'the page shows the apparatus, the V → p → λ chain, the grating condition and the model limits'() {
    const section = sectionMarkup('sec-simulations');
    const info = section.slice(section.indexOf('<div id="info01"'));
    for (const word of ['ปืนอิเล็กตรอน', 'ผลึกนิกเกิล', 'ตัวตรวจจับ', 'ความต่างศักย์', 'โมเมนตัม', 'ความยาวคลื่น', 'ไม่ตรงสเกลจริง']) {
      assert.ok(info.includes(word), `the infographic text mentions ${word}`);
    }
    assert.ok(info.includes('E_k = eV'), 'E_k = eV is shown');
    assert.ok(info.includes('\\sqrt{2mE_k}'), 'p = √(2mE_k) is shown');
    assert.ok(info.includes('\\lambda = h/p'), 'λ = h/p is shown');
    assert.ok(info.includes('D\\sin\\varphi = n\\lambda'), 'the grating condition is shown');
    assert.ok(info.includes('0.167'), 'the 54 V wavelength from P01 is shown');
    assert.ok(info.includes('1927'), 'the historical date is given');
    assert.match(info, /ไม่ได้มาจากตัวอย่างใน PART B/, 'the page says D is not from the PART B examples');
    assert.match(info, /ไม่ใช่ข้อมูลที่วัดจริง/, 'the page says the curve is not measured data');
  },
  'INFO01 adapters build the DOM without innerHTML and use no storage, network, timers, animation loop or eval'() {
    for (const file of ['adapters/ui/davisson-germer-ui.js', 'adapters/canvas/davisson-germer-plotter.js']) {
      const code = stripComments(read(join(SRC, file)));
      for (const pattern of [
        /\binnerHTML\b/, /\binsertAdjacentHTML\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bfetch\s*\(/,
        /\bXMLHttpRequest\b/, /\bsetInterval\b/, /\bsetTimeout\b/, /\beval\s*\(/,
        /\brequestAnimationFrame\b/, /\bMath\.random\b/
      ]) {
        assert.doesNotMatch(code, pattern, `${file} must not use ${pattern}`);
      }
    }
  },
  'the plotter only draws: it imports nothing from the physics or application layers'() {
    const plotter = read(join(SRC, 'adapters/canvas/davisson-germer-plotter.js'));
    assert.deepEqual(parseImports(plotter), [], 'the plotter has no imports; it draws the snapshot it is given');
  }
});
