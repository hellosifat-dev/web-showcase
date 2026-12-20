# Paak · Dhaka on Wax

[Watch the reel](paak-reel.mp4) · [Cover](paak-cover.jpg) · [Captions](caption.txt) · [Eight slides](carousel/) · [Live site](https://paak.sifat.codes/) · [Site source](https://github.com/hellosifat-dev/product-websites/tree/main/paak)

The laptop opens once on a studio desk. The camera stays fixed while the viewer builds a four-song mixtape, copies its link and designs a record sleeve. The video runs for 32 seconds at 1080 × 1920 and 30 fps. It uses an original instrumental score and click effects. The four classic recordings are linked on the website and are not in the video.

## Rebuild

Use Node.js, Microsoft Edge and FFmpeg on PATH. Run npm ci at the repository root. Keep product-websites beside this checkout or set PAAK_SITE to the absolute path of its paak folder. The original site revision was 676ad5b.

From this directory run the commands below. All generated files go into build/, keeping the published files intact.

~~~sh
node source/render.mjs test
node source/render.mjs
node source/verify.mjs
node source/carousel.mjs
~~~

The test renders selected frames without encoding video. The full render generates the music and checks the camera and laptop bounds on every frame. The verifier measures three fixed details after the lid opens. The carousel demonstrates a separate two-song example.

The desk uses the CC0 [oak veneer](https://polyhaven.com/a/oak_veneer_01) and [brown leather](https://polyhaven.com/a/brown_leather) textures from Poly Haven. The scene uses the repository's Three.js bundle and the site's Anton font.
