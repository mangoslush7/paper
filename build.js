// src/ 를 합쳐 index.html 하나를 만듭니다 (외부 패키지 없음)
const fs = require('node:fs'),
  path = require('node:path');
const SRC = path.join(__dirname, 'src');
// 화면 파일 실행 순서
const SCREEN = [
  'common/format-number',
  'common/start-screen',
  'common/fetch-state',
  'common/show-error',
  'common/draw-sprite',
  'common/draw-island',
  'common/run-scene',
  'dashboard/draw-factory',
  'dashboard/draw-chart',
  'scanner/draw-scan',
  'scenario/draw-mixer',
];
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const REQUIRE = /require\('(\.[^']+)'\)/g;
const modules = new Map(); // 의존 순서대로 담김

// 상대 경로 require를 모듈 이름으로 바꾸고, 필요한 모듈을 따라가며 모음
function link(code, from) {
  return code.replace(REQUIRE, (_, rel) => {
    const id = path.posix.join(path.posix.dirname(from), rel);
    if (!modules.has(id)) modules.set(id, link(read(id), id));
    return `require('${id}')`;
  });
}

// 화면 파일은 한 범위를 같이 쓰므로, 겹쳐 가져오는 이름은 한 번만 선언
const imports = new Map();
const IMPORT = /^const \{([^}]+)\} = require\(('[^']+')\);\n/gm;
const screen = SCREEN.map((n) => {
  const file = `screen/js/${n}.js`;
  return link(read(file), file).replace(IMPORT, (_, names, id) => {
    for (const name of names.split(',')) if (name.trim()) imports.set(name.trim(), id);
    return '';
  });
});
const header = [...imports].map(([name, id]) => `const { ${name} } = require(${id});`);
const app = [...header, ...screen, 'startScreen();'].join('\n');

const loader = `const M = {}, C = {};
const require = (id) => {
  if (!C[id]) {
    C[id] = { exports: {} };
    M[id](C[id]);
  }
  return C[id].exports;
};`;
const defs = [...modules].map(([id, code]) => `M['${id}'] = (module) => {\n${code}};`);
const script = [loader, ...defs, `(() => {\n${app}\n})();`].join('\n');
// 글꼴도 한 파일에 넣음 (갈무리체, OFL 1.1)
const font = ([name, file, weight]) =>
  `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(SRC, 'screen/font', file)).toString('base64')}) format('woff2')}`;
const fonts = [
  ['SlushPixel', 'pixel.woff2', 400],
  ['SlushPixel', 'pixel-bold.woff2', 700],
  ['SlushMini', 'mini.woff2', 400],
]
  .map(font)
  .join('\n');
const page = read('screen/template.html').replace(
  '/*STYLES*/',
  () => '\n' + fonts + '\n' + read('screen/css/styles.css'),
);
const html = page.replace('</body>', '').replace('</html>', '').trimEnd();
fs.writeFileSync(
  path.join(__dirname, 'index.html'),
  `${html}\n<script>\n${script}\n</script>\n</body>\n</html>\n`,
);
