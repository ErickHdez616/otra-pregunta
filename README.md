# Otra pregunta · One more question

[**Contar los mosaicos**](https://erickhdez616.github.io/otra-pregunta/) · [**English**](https://erickhdez616.github.io/otra-pregunta/?lang=en) · [**Clase de 12 minutos / Lesson plan**](LESSON.md) · [**Método / Method**](METHOD.md)

Una figura tiene un marco de cuatro piezas y una franja de tres. La respuesta fue siete. Si esa es toda la evidencia, ¿cómo sé si se contó el marco una vez o si se repetirá con cada franja?

Diseñé doce secuencias con ayuda de IA para que un tutor elija la siguiente pregunta. Para cada una escribí una respuesta inicial y una regla que indica si se puede preparar una nota para casa. Todo el cálculo se hace con las piezas y las cantidades de la propia figura.

![Cuatro azulejos de flores y dos franjas de tres hojas.](preview.jpg)

Dibujé las flores del marco y las hojas de las franjas por separado. Al tocar una pieza se marca y se suma al recuento. Un segundo toque la retira de la cuenta. Para recorrer el mosaico con teclado usa Tab, las flechas y la barra espaciadora. También puedes escribir el total directamente.

## Un recorrido de dos minutos

1. En [A](https://erickhdez616.github.io/otra-pregunta/) la primera cuenta es compatible con cuatro fórmulas. Muestra los resultados para dos franjas. Predicen 7, 10, 11 y 14.
2. Escribe 14. Compara el dibujo con la fórmula que repite el marco. Pregunta si se agregó otro borde o solo una franja. Escribe después 10. Esta cifra sustituye la anterior y conserva la pista inicial.
3. Abre [B](https://erickhdez616.github.io/otra-pregunta/?sample=B), [D](https://erickhdez616.github.io/otra-pregunta/?sample=D) y [E](https://erickhdez616.github.io/otra-pregunta/?sample=E). En los tres casos hay un acierto en dos respuestas. Mira cómo cambia la pregunta para la próxima sesión.
4. En [H](https://erickhdez616.github.io/otra-pregunta/?sample=H) la nota familiar está bloqueada. En [I](https://erickhdez616.github.io/otra-pregunta/?sample=I) intercambiar dos tamaños iguales da la misma secuencia. Hace falta otro patrón.

## Lo que comprobé

Generé 2,240 problemas. En 438 había más de una explicación y otra figura podía separar al menos dos. Comparé tres maneras de elegir esa figura.

| Siguiente pregunta | Casos con una sola fórmula restante |
| --- | ---: |
| Pedir siempre dos franjas | 398 de 438 |
| Aumentar una franja, volviendo a cero después de seis | 422 de 438 |
| Elegir la figura con el grupo más pequeño en el peor caso | 422 de 438 |

La regla sencilla empató en cada problema con la elección calculada. En 24 casos el criterio de dos franjas repitió la pregunta inicial. No lo usaría como única referencia. Conservaría la tabla de predicciones para discutir por qué hay un empate. Los resultados miden fórmulas distinguibles en una colección diseñada, sin medir enseñanza, retención ni aprendizaje.

## Reproducir en local

Usé Node.js 22 o posterior y Python 3.11 o posterior. Todo funciona con las bibliotecas incluidas.

```sh
node study.mjs
node --test
python -B independent.py
```

La opción `node study.mjs --csv` vuelve a generar [las 2,240 filas](outcomes.csv). La comprobación independiente valida 33,600 campos. [Los controles](test/atelier.test.mjs) incluyen 10,920 combinaciones de notas en español e inglés. [La hoja de clase](LESSON.md) funciona en papel.

## English

I built a short algebra workshop around a four-tile border. One strip adds three tiles. Four possible rules predict seven for that first picture. What should a tutor ask next?

Open [sequence A](https://erickhdez616.github.io/otra-pregunta/?lang=en). Enter 14 for two strips, then enter 10. Compare the tutor prompts. The second count replaces the first. [Sequences B, D and E](https://erickhdez616.github.io/otra-pregunta/?lang=en&sample=B) each have one correct response out of two, with three different patterns. In [sequence H](https://erickhdez616.github.io/otra-pregunta/?lang=en&sample=H) the family note stays locked. I wrote the sequences and permission settings for this lesson. No messages leave the page.

Across 438 cases where another picture could distinguish at least two formulas, both a simple next-step rule and a calculated split left just one formula in 422 cases. Always asking for two strips did that in 398. I checked each entry using an independent Python table. The [method](METHOD.md) explains why two rules can give exactly the same numbers. The counts say nothing about any learner’s ability.

Tap a tile to count it. Tap again to remove its mark. With a keyboard, Tab moves into the mosaic, the arrow keys move between tiles and Space marks one. You can also type a total.

[Teaching notes](LESSON.md) include a paper version, a solved sequence and handoff prompts. Personal project built with AI assistance.
