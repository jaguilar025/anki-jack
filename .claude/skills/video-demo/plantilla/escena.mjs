// Lo que pasa en la app durante la toma. Corre en tiempo real contra el servidor de desarrollo.
// No tiene que coincidir con la narración: en video.html se recorta y acomoda con clips y marcas.
// API completa: .claude/skills/video-demo/referencias/escena.md
export default async function escena({ ir, tocar, escribir, esperar, esperarA, esperarCarga, esperarVoz, marca, chat }) {
  // Respuestas de la compañera, en orden, con el formato de la app:
  // japonés [ES] traducción [EMOTION] happy|sad|angry|surprised|relaxed|neutral
  chat(
    'こんにちは！今日はいい天気ですね。[ES]¡Hola! Qué buen día hace hoy.[EMOTION]happy',
    'すごい！日本語、上手ですね！[ES]¡Wow! ¡Hablas muy bien japonés![EMOTION]surprised',
  );

  await ir('/avatar-chat');
  await esperarA('button.ribbon:has-text("Hablar con")');
  await esperarCarga('Cargando avatar');
  await esperar(1500); // que el avatar termine de aparecer
  marca('listo');

  await tocar('button.ribbon:has-text("Hablar con")', { marca: 'empezar' });
  await esperarVoz(); // saludo de la compañera
  marca('saludo-fin');

  await escribir('textarea', 'こんにちは！', { marca: 'escribir' });
  await esperar(300);
  await tocar('button[aria-label="Enviar"]', { marca: 'enviar' });
  await esperarVoz();
  marca('respuesta-fin');
  await esperar(800);
}
