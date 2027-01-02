const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { test, describe } = require('node:test');
const { Chess } = require('chess.js');

const root = path.join(__dirname, '..');

describe('Academia Alekhins - Auditoría de Seguridad, Pagos y Ajedrez (Tests Reales)', () => {
  test('auth-options.ts no contiene bypasses de contraseñas demo ni fallback hardcodeado de NEXTAUTH_SECRET', () => {
    const src = fs.readFileSync(path.join(root, 'lib', 'auth-options.ts'), 'utf8');
    assert.ok(!src.includes('admin123_hash'), 'No debe aceptar admin123_hash');
    assert.ok(!src.includes('alumno123_hash'), 'No debe aceptar alumno123_hash');
    assert.ok(!src.includes('alekhins-chess-academy-super-secret-key'), 'No debe tener fallback hardcodeado');
    assert.ok(!src.includes('allowDangerousEmailAccountLinking: true'), 'No debe permitir account linking peligroso');
    assert.ok(!src.includes('passwordHash === credentials.password'), 'No debe comparar contraseñas en texto plano');
  });

  test('lib/auth.ts elimina cookie sin firma alekhins_auth_token y middleware sincroniza secreto JWT', () => {
    const authSrc = fs.readFileSync(path.join(root, 'lib', 'auth.ts'), 'utf8');
    const mwSrc = fs.readFileSync(path.join(root, 'middleware.ts'), 'utf8');
    assert.ok(!authSrc.includes('alekhins_auth_token'), 'No debe confiar en cookie UUID sin firma');
    assert.ok(!mwSrc.includes('alekhins-chess-academy-super-secret-key'), 'middleware no debe usar secreto hardcodeado distinto');
    assert.ok(mwSrc.includes('resolveEdgeSecret'), 'middleware debe derivar la misma clave JWT que auth-options');
  });

  test('GET /api/homework exige autenticación y restringe PII', () => {
    const src = fs.readFileSync(path.join(root, 'app', 'api', 'homework', 'route.ts'), 'utf8');
    assert.ok(src.includes('if (!user)'), 'GET debe exigir sesión');
    assert.ok(src.includes('student: { userId: user.id }'), 'Alumnos solo deben ver sus entregas');
  });

  test('lib/drenvio.ts corrige el bug aritmético 3-5 (-2 días)', () => {
    const src = fs.readFileSync(path.join(root, 'lib', 'drenvio.ts'), 'utf8');
    assert.ok(!src.includes('3-5'), 'No debe contener 3-5 sin comillas (evaluaba a -2)');
  });

  test('checkout/stripe/route.ts recalcula el costo de envío en servidor', () => {
    const src = fs.readFileSync(path.join(root, 'app', 'api', 'checkout', 'stripe', 'route.ts'), 'utf8');
    assert.ok(src.includes('getDrEnvioRates('), 'Debe recalcular tarifas de envío en servidor');
    assert.ok(!src.includes('Math.max(0, shippingMethod.cost)'), 'No debe confiar en shippingMethod.cost del cliente');
  });

  test('webhook/stripe/route.ts falla cerrado en producción y usa transacción atómica', () => {
    const src = fs.readFileSync(path.join(root, 'app', 'api', 'webhook', 'stripe', 'route.ts'), 'utf8');
    assert.ok(src.includes("process.env.NODE_ENV === 'production'"), 'Debe rechazar falta de secreto en producción');
    assert.ok(src.includes('prisma.$transaction'), 'Debe actualizar orden, pago e inventario en transacción');
    assert.ok(src.includes('decrement: item.quantity'), 'Debe usar decremento atómico de stock');
  });

  test('scripts/build.js no ejecuta db push --accept-data-loss en producción', () => {
    const src = fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8');
    assert.ok(!src.includes('--accept-data-loss'), 'No debe usar --accept-data-loss en builds de producción');
  });

  test('next.config.mjs restringe remotePatterns y cachea Stockfish WASM inmutablemente', () => {
    const src = fs.readFileSync(path.join(root, 'next.config.mjs'), 'utf8');
    assert.ok(!src.includes("hostname: '**'"), 'No debe permitir hostname wildcard **');
    assert.ok(src.includes('/stockfish/:path*'), 'Debe cachear Stockfish WASM');
  });

  test('Base real de puzzles de Lichess (lib/puzzlesData.ts) contiene posiciones y soluciones 100% legales', () => {
    const src = fs.readFileSync(path.join(root, 'lib', 'puzzlesData.ts'), 'utf8');
    const jsonStart = src.indexOf('export const CHESS_PUZZLES: ChessPuzzle[] = ') + 'export const CHESS_PUZZLES: ChessPuzzle[] = '.length;
    const jsonStr = src.slice(jsonStart).trim().replace(/;$/, '');
    const puzzles = JSON.parse(jsonStr);

    assert.ok(puzzles.length >= 200, `Esperados >= 200 puzzles, encontrados ${puzzles.length}`);

    for (const p of puzzles) {
      const c = new Chess(p.fen);
      for (const mv of p.moves) {
        const res = c.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] || undefined });
        assert.ok(res, `Jugada ilegal ${mv} en puzzle ${p.id}`);
      }
    }
  });

  test('Evaluación diagnóstica completa tiene exactamente 50 preguntas de ajedrez y todos sus FEN son válidos', () => {
    const src = fs.readFileSync(path.join(root, 'components', 'training', 'LevelAssessmentQuiz.tsx'), 'utf8');
    const q = (src.match(/id:\s*'q-/g) || []).length;
    const e = (src.match(/id:\s*'e-/g) || []).length;
    const a = (src.match(/id:\s*'a-/g) || []).length;
    assert.strictEqual(q + e + a, 50, `Se esperaban 50 preguntas, hay ${q + e + a}`);

    const fens = [...src.matchAll(/fen:\s*'([^']+)'/g)].map((m) => m[1]);
    for (const fen of fens) {
      assert.doesNotThrow(() => new Chess(fen), `FEN inválido en test: ${fen}`);
    }
  });
});
