# Qué puede decir una cuenta

## Una observación

El marco tiene `b` piezas y cada franja tiene `s`. Observamos el par `(x,y)` de franjas y piezas contadas, con `x` entre 0 y 6. La figura que pedimos construir es `b + sx`. Para practicar cómo preguntar, propongo cinco reglas posibles.

| Regla | Expresión | Con 4 fijas, 3 por franja y x = 2 |
| --- | --- | ---: |
| Marco una vez | `b + sx` | 10 |
| Repetir el marco | `(b + s)x` | 14 |
| Mantener una franja | `b + s` | 7 |
| Intercambiar tamaños | `s + bx` | 11 |
| Contar solo franjas | `sx` | 6 |

Los nombres describen operaciones matemáticas, sin asignarlas a la persona. El resultado puede venir de otro procedimiento. No estimo probabilidades ni asigno una calificación.

- Cada respuesta numérica conserva las reglas que predicen ese valor para esa figura. Las pistas de una muestra se cruzan por igualdad exacta. Una respuesta omitida no aporta una restricción. Cero sí es una respuesta.
- Si quedan varias, agrupo sus predicciones para cada pregunta aún sin contestar. Elijo el menor de los máximos tamaños de grupo. Desempato a favor de más resultados distintos, luego la figura positiva más corta. Dejo cero al final del desempate. Así puedo mostrar tanto el marco como una franja cuando ambas preguntas separan lo mismo.
- Si no se puede separar más, comparo el procedimiento con el dibujo o cambio las cantidades. Si ninguna regla explica la secuencia, vuelvo a los pasos. Una corrección legítima puede hacer incompatible el conjunto.
- El permiso ficticio forma parte de la muestra. La casilla de comprobación se restablece cuando cambian la respuesta, la figura, el idioma o el caso. No hay servicio de mensajería, registro de clases ni identificación de participantes. El enlace conserva solo el idioma y la clave del caso de muestra.

## Estudio reproducible

Combiné ocho tamaños iniciales y ocho tamaños de franja, todos entre 1 y 8. Para cada pareja generé siete preguntas iniciales y cinco reglas que producen una respuesta determinista. El universo de 2,240 filas es un producto cartesiano. Dos reglas pueden dar exactamente la misma observación. Las ponderé por igual para inspeccionar el comportamiento del código. No hay 2,240 alumnos distintos.

| Paso | Filas |
| --- | ---: |
| Una fórmula desde el inicio | 1,706 |
| Dos fórmulas desde el inicio | 278 |
| Cuatro fórmulas desde el inicio | 256 |
| Ambiguas en total | 534 |
| Ambiguas sin otra pregunta capaz de separar | 96 |
| Admiten una pregunta que separa al menos un par | 438 |

Para las 438 filas, la regla generadora contestó de nuevo. **422** quedaron con una sola fórmula tanto con la pregunta calculada como al incrementar `x` en una unidad, volviendo a cero después de seis. El tamaño final coincidió en cada fila. Las 16 restantes conservaron la equivalencia entre `b + sx` y `s + bx` por tener `b = s`. Al usar siempre dos franjas quedaron 398 con una regla única. En 24 casos esa pregunta repetía la original. La comparación con el incremento ayuda a evitar que esta referencia dé una ventaja artificial al cálculo.

El criterio calculado dibujaría 694 franjas en total frente a 836 de incrementar. Esa diferencia describe tamaño gráfico, no tiempo ni aprendizaje. Para una primera prueba en papel basta incrementar y pedir una explicación. La tabla tiene sentido como apoyo para quien quiere averiguar qué predicen operaciones alternativas.

## Archivos y verificación

- [math.mjs](docs/math.mjs) define las figuras y las doce muestras. [coach.mjs](docs/coach.mjs) crea los textos y [atelier.js](docs/atelier.js) dibuja la interfaz.
- [study.mjs](study.mjs) genera [outcomes.csv](outcomes.csv). `probe` queda vacío cuando una pregunta adicional no divide el conjunto. `chosen` cuenta las reglas restantes, conservando las iniciales si no se propone otra figura. `plus_one_mod7` usa la siguiente figura en el ciclo de siete. `worst_0` a `worst_6` indican cuántas explicaciones podrían seguir empatadas en el grupo más grande para cada pregunta.
- [independent.py](independent.py) arma una tabla completa con interceptos y diferencias, sin importar el código anterior. Verifica la unicidad y cobertura de las cuatro claves por fila y contrasta los otros quince campos, 33,600 en total.
- Las pruebas automatizadas incluyen omisiones, límites, idiomas, notas y consistencia de los ejemplos. La simulación de permiso solo ilustra una comprobación. Una página local sin autenticación no debe administrar consentimientos reales.

## English summary

The picture has `b` fixed tiles and `s` new tiles per strip. I keep the formulas that agree with every recorded count, skipping missing responses. The next question minimizes the largest possible tied group. Ties favor more distinct counts, then the smallest positive number of strips and finally zero. A mixed answer pattern can reflect a correction. An exact fit still needs an explanation.

There are 2,240 generated rows. Of 534 initially ambiguous rows, 96 have no remaining split. For the other 438 I compare a fixed question, the next strip count modulo seven and the calculated question. The latter two leave exactly the same number of rules in every row. They yield one remaining rule in 422 cases and two identical numerical rules in 16. Always asking about two strips repeats the first question in 24 cases. That comparison alone would overstate the benefit of calculating a split.

The generator assumes one stable formula per trial. The outcome measures numerical ambiguity under that assumption. It cannot estimate learning, time saved, or the frequency of a particular mistake. In a classroom I would start by changing the number of strips and asking for reasoning. Use the table to discuss predictions if helpful.
