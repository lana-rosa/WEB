// Capítulo 1 de «Rosina y la granja tejida»: El nido vacío (cadeneta). BORRADOR: falta la experta en crochet.
// f = fondo · q = quién habla · a = figuras en escena · t = texto · o = opciones [texto, respuesta, quién responde, 1 si hay que probar otra vez]
// audio = texto exacto ya grabado con la voz de Rosina (si cambia una letra, deja de sonar la grabación).
export const TITULO='El nido vacío';
const L6=(titulo,texto,dib,adulto)=>({f:'mesa',q:'Rosina',leccion:1,titulo,t:texto,audio:`${titulo}. ${texto}`,dib,adulto});
export const CAPITULO=[
{f:'granja',q:'Rosina',a:['rosina:saludo'],t:'¡Hola! Soy Rosina. ¡Qué bueno que llegaste! Esta es la Granja Tejida. Aquí todo está hecho de lana.'},
{f:'granja',q:'Rosina',a:['rosina:sorpresa'],t:'Pero escucha… ¡qué silencio! No se oye ni un «pío». ¡La granja no tiene animalitos!'},
{f:'granja',q:'Rosina',a:['rosina:pensando'],t:'¿Qué hacemos primero?',o:[
 ['Mirar dentro del granero','¡Buena idea! Entremos despacito.'],
 ['Llamar con voz suave','«¿Hay alguien?»… ¡Oí un suspiro en el granero! Entremos despacito.']]},
{f:'nido',q:'Nidia',a:['nido','nidia:triste'],t:'Ay… hola. Soy Nidia, la gallina. Perdona que hoy no cante.'},
{f:'nido',q:'Nidia',a:['nido','nidia:triste'],t:'Hice este nido con mucho cariño. Pero mis pollitos todavía no están tejidos, y el nido sigue vacío.'},
{f:'nido',q:'Rosina',a:['rosina:triste','nidia:triste'],t:'Nidia está triste. ¿Qué le dices tú?',o:[
 ['Estoy aquí contigo.','Gracias. Con compañía, la tristeza pesa menos.','Nidia'],
 ['¿Qué necesitas, Nidia?','Qué linda pregunta. Necesito a alguien que me ayude a tejer.','Nidia'],
 ['¿Tejemos tus pollitos?','¿De verdad? ¡Ay, se me esponjan las plumas!','Nidia']]},
{f:'nido',q:'Luna',a:['luna:saludo','nidia:triste'],t:'Hola… Muchas veces pienso que no me va a salir a la primera. Mi abuela me dijo: “Una puntada a la vez”.'},
{f:'nido',q:'Luna',a:['luna:celebra','rosina:idea'],t:'Voy con ustedes. ¡Entre todos tejemos el primer pollito!'},
{f:'mesa',q:'Rosina',a:['rosina:gancho'],t:'Necesitamos lana amarilla, lisa y gruesa, y un gancho de 5 a 6 mm. ¡Y una persona adulta cerca! Si hoy no tienes lana, puedes mirar y jugar.'},
L6('Prepara el hilo','Busca la punta del hilo que sale del ovillo. Saca un trozo del largo de tu brazo: esa será la cola.','ovillo','La cola mide lo mismo que el brazo del niño o la niña. No la corten todavía.'),
L6('Haz un lazo','Cruza el hilo sobre sí mismo para formar un lazo, como una letra “o”. Deja la cola por debajo del cruce.',{tipo:'nudo1'},'Es normal que el primer nudo cueste. Puede hacerlo usted la primera vez para que lo observe.'),
L6('El nudo inicial (nudo corredizo)','Pasa el gancho por el centro del lazo. Con el gancho, toma la hebra que viene del ovillo y pásala a través del lazo. Coloca el nuevo bucle en el gancho y tira suavemente de la cola para ajustar el nudo.',{tipo:'nudo2'},'Compruebe que el bucle se deslice por el gancho sin quedar flojo ni demasiado apretado.'),
L6('Cómo sostener todo (agarre de cuchillo)','Sostén el gancho con la mano que más usas, como si sujetaras un cuchillo. Con la otra mano, sujeta la base del nudo entre el pulgar y el dedo medio.',{tipo:'manos'},'Si teje con la mano izquierda, son los mismos pasos en espejo. Los dedos deben ir relajados.'),
L6('Tu primera cadeneta','Toma la hebra que viene del ovillo y pásala por encima del gancho, de atrás hacia adelante. Gira un poquito la punta hacia abajo para enganchar el hilo y pásalo a través del bucle que ya está en el gancho. ¡Has hecho una cadeneta!',{tipo:'cadena1'},'Se teje con la hebra que viene del ovillo. La cola solo sirve para ajustar el nudo.'),
{f:'mesa',q:'Rosina',labor:0,t:'¿Qué hago ahora para tejer la primera cadeneta?',o:[
 ['Saco el gancho del bucle','Si lo saco, el bucle se suelta. ¡Qué bueno que lo pensamos! Probemos otra idea.',,1],
 ['Corto el hilo','Todavía necesitamos el hilo largo. Y las tijeras las usa una persona adulta. ¡Probemos otra idea!',,1],
 ['Paso el hilo por encima del gancho','¡Eso es! Después lo tomo con la curva del gancho y lo paso por el bucle.']]},
{f:'mesa',q:'Rosina',teje:5,t:'¡Ahora tú! Teje cinco cadenetas para Nidia, una puntada a la vez.'},
L6('Repite y cuenta','Repite el movimiento para hacer más cadenetas. Para contarlas, mira las “V” que se forman en la cadeneta. El bucle que queda en el gancho no se cuenta.',{tipo:'cadenas',n:6,numeros:true},'Ayuda pasar el dedo por cada V, sin contar el bucle del gancho.'),
{f:'mesa',q:'Luna',labor:5,sinNumeros:1,t:'¿Cuántas cadenetas hay aquí?',o:[
 ['5','¡Sí, son 5! Contaste cada V con calma.'],
 ['6','¡Casi! Contaste también el bucle del gancho, y ese no se cuenta. ¡Probemos otra vez!',,1],
 ['7','Pasemos el dedo por cada V, una por una. ¡Probemos otra vez!',,1]]},
{f:'mesa',q:'Rosina',larga:20,t:'Espiral necesita 20 cadenetas. ¡Sigamos de cinco en cinco!'},
{f:'mesa',q:'Rosina',a:['luna:piensa'],t:'La cadeneta de Luna quedó muy apretada y el gancho no entra. ¿Qué puede hacer?',audio:'La cadeneta de Luna quedó muy apretada y el gancho no entra. ¿Qué puede hacer? Jalar el hilo con más fuerza.. Dejar el hilo un poquito más flojo al jalar.. Apretar el nudo con la mano.',o:[
 ['Jalar el hilo con más fuerza.','Así quedaría más apretada. Necesita más espacio, no más fuerza. ¡Probemos otra vez!','Luna',1],
 ['Dejar el hilo un poquito más flojo al jalar.','¡Ahora el gancho entra fácil! Gracias, me ayudaste mucho.','Luna'],
 ['Apretar el nudo con la mano.','El nudo ya está bien. Lo apretado son mis puntadas. ¡Probemos otra vez!','Luna',1]]},
{f:'mesa',q:'Rosina',practica:1,t:'Ahora, con tu lana. Marca cada paso cuando lo tengas.',lista:['Hago el nudo inicial con ayuda.','Tejo 20 cadenetas. Si me canso, con 11 basta.','Cuento las V con el dedo.','Una persona adulta corta el hilo y asegura la punta.'],
 adulto:'Para asegurar: corte dejando unos 10 cm, tome esa hebra con el gancho, pásela por el último bucle y ajuste. Puede tomar varias sesiones; no hace falta que quede parejo.'},
{f:'mesa',q:'Rosina',arma:3,pasos:['¡Hagamos el pollito! Primero, enrolla la cadeneta como un caracol.','¡Un caracol de lana! Una persona adulta te ayuda a pegarlo sobre un círculo de cartón amarillo.','Deja que seque. Después, dibuja los ojos, el pico y las patitas.','¡Mira quién apareció!'],botones:['Enrollar','Pegar','Dibujar la cara'],
 adulto:'Use pegamento escolar no tóxico y recorte usted el cartón. Ojos dibujados, sin botones ni piezas pequeñas. Es un adorno plano, no un juguete para menores de 3 años.'},
{f:'nido',q:'Nidia',a:['nidia:feliz','pollito'],t:'¡Pío, pío! ¡Es Espiral, mi primer pollito! Lo tejiste tú, puntada a puntada.'},
{f:'nido',q:'Rosina',a:['rosina:pensando','nidia:feliz'],t:'¿Qué haces cuando algo no te sale a la primera?',o:[
 ['Respiro y lo intento otra vez','Yo también respiro hondo… ¡y se me esponjan las plumas!','Nidia'],
 ['Pido ayuda','Yo pedí ayuda hoy. ¡Y mira qué lindo salió!','Nidia'],
 ['Descanso y vuelvo','Un ratito en el nido también ayuda.','Nidia'],
 ['Pruebo de otra forma','¡Así se descubren cosas nuevas!','Nidia']]},
{f:'granja',q:'Nidia',a:['nidia:feliz','pollito'],t:'¡Co, co, cocorocó! ¡Hoy sí canto! ¿Oyes, granja? ¡Ya no estamos en silencio!'},
{f:'nido',q:'Rosina',a:['rosina:sorpresa','huevo'],toca:1,t:'¡Espera! En el nido hay un huevito dormido. ¿Lo tocas con cuidado?',luego:'¡Dio un saltito! ¿Quién vivirá ahí? Quizá lo despierten más puntadas…'},
{f:'granja',q:'Rosina',a:['rosina:celebra'],fin:1,t:'¡Terminaste el primer capítulo! Allá en el charco, alguien oyó cantar a Nidia…'}
];
export const CAPITULOS=['El nido vacío','El charco sin renacuajos','La huerta quieta','El granero ordenado','El estanque en calma','El huevito dormido'];
export const ELENCO=[
['nidia','Nidia','La gallina. Prepara nidos y canta cuando está contenta.','pollito','Espiral'],
['renata','Renata','La rana del charco. Pregunta todo y salpica mucho.','renacuajos','Coma y Puntico'],
['alina','Alina','La mariposa de la huerta. Habla bajito y va a su ritmo.','fila','Fila'],
['migaja','Migaja','La ratona del granero. Guarda botones e hilos.','boton','Botón'],
['marina','Marina','La pata. Enseña a nadar en el estanque.','dedal','Dedal'],
['huevoSolo','El huevito dormido','Está en el nido desde el primer día.','solecito','Solecito']
];
