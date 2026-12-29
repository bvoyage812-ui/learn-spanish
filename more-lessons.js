// Lessons 5 to 20 of every level. (Lessons 1 to 4 are in lessons.js.)
// Two kinds of lesson:
//   words: `spanish = english` on each line or between semicolons. The page asks them in both directions.
//   fill:  one question per line: big text | question | correct answer | wrong answer | wrong answer
//          A question with ___ in it is shown as “Complete: …”.
const MORE_LESSONS = [
  /* ==================== A1 ==================== */
  [
    { title: 'Colors', about: 'Name the colors around you.', tags: ['Colors', 'Words'], words: `
      rojo = red; azul = blue; verde = green; amarillo = yellow; negro = black; blanco = white; gris = gray; rosa = pink;
      morado = purple; marrón = brown; naranja = orange; dorado = golden; plateado = silver; claro = light; oscuro = dark` },
    { title: 'Numbers to 100', about: 'Count higher and catch prices and ages.', tags: ['Numbers', 'Words'], words: `
      once = 11; doce = 12; trece = 13; catorce = 14; dieciséis = 16; diecinueve = 19; veintidós = 22; treinta y tres = 33;
      cuarenta = 40; cincuenta = 50; sesenta = 60; setenta = 70; ochenta = 80; noventa = 90; noventa y nueve = 99` },
    { title: 'Months & seasons', about: 'Talk about the year and birthdays.', tags: ['Calendar', 'Words'], words: `
      enero = January; febrero = February; marzo = March; abril = April; mayo = May; junio = June; julio = July; agosto = August;
      septiembre = September; octubre = October; noviembre = November; diciembre = December; la primavera = spring; el verano = summer; el otoño = fall; el invierno = winter` },
    { title: 'Animals', about: 'Meet pets, farm animals and wild ones.', tags: ['Animals', 'Words'], words: `
      el perro = dog; el gato = cat; el pájaro = bird; el pez = fish; el caballo = horse; la vaca = cow; el cerdo = pig; la oveja = sheep;
      el conejo = rabbit; el ratón = mouse; el oso = bear; el león = lion; la tortuga = turtle; la mariposa = butterfly; el mono = monkey; la gallina = hen` },
    { title: 'First food words', about: 'Say what you eat and drink.', tags: ['Food', 'Words'], words: `
      el arroz = rice; el huevo = egg; la carne = meat; el pescado = fish; la sopa = soup; la ensalada = salad; la fruta = fruit; la naranja = orange;
      la fresa = strawberry; la papa = potato; el tomate = tomato; el azúcar = sugar; la sal = salt; el jugo = juice; el té = tea; la cerveza = beer` },
    { title: 'The body', about: 'Point to your head, shoulders, knees and toes.', tags: ['Body', 'Words'], words: `
      la cabeza = head; el ojo = eye; la nariz = nose; la boca = mouth; la oreja = ear; el pelo = hair; el brazo = arm; la mano = hand;
      el dedo = finger; la pierna = leg; el pie = foot; la rodilla = knee; la espalda = back; el estómago = stomach; el diente = tooth; el cuello = neck` },
    { title: 'Clothes', about: 'Say what you are wearing.', tags: ['Clothes', 'Words'], words: `
      la camisa = shirt; la camiseta = T-shirt; los pantalones = pants; la falda = skirt; el vestido = dress; los zapatos = shoes; los calcetines = socks; el sombrero = hat;
      el abrigo = coat; la chaqueta = jacket; la bufanda = scarf; los guantes = gloves; el cinturón = belt; las botas = boots; el traje de baño = swimsuit` },
    { title: 'Around the house', about: 'Name rooms and furniture.', tags: ['Home', 'Words'], words: `
      la cocina = kitchen; el baño = bathroom; el dormitorio = bedroom; la sala = living room; la puerta = door; la ventana = window; la mesa = table; la silla = chair;
      la cama = bed; el sofá = sofa; la lámpara = lamp; el espejo = mirror; la escalera = stairs; el jardín = garden; el techo = roof; la llave = key` },
    { title: 'In the classroom', about: 'Learn the words you need to study.', tags: ['School', 'Words'], words: `
      el libro = book; el cuaderno = notebook; el lápiz = pencil; el bolígrafo = pen; la mochila = backpack; el maestro = teacher; la pregunta = question; la respuesta = answer;
      la palabra = word; la página = page; la tarea = homework; el examen = exam; las tijeras = scissors; el papel = paper; la escuela = school; la pizarra = board` },
    { title: 'El, la, los, las', about: 'Choose the right word for “the”.', tags: ['Articles', 'Gender'], fill: `
      Libro | ___ libro es nuevo. | El | La | Los
      Casa | ___ casa es grande. | La | El | Las
      Gatos | ___ gatos duermen. | Los | Las | El
      Flores | ___ flores son rojas. | Las | Los | La
      Mano | ___ mano está fría. | La | El | Los
      Día | ___ día es bonito. | El | La | Las
      Canción | ___ canción es triste. | La | El | Los
      Mapa | ___ mapa está aquí. | El | La | Las
      Ciudad | ___ ciudad es antigua. | La | El | Los
      Lunes | “El lunes” means… | on Monday | the moon | in the morning
      Coches | ___ coches son caros. | Los | Las | El
      -ción | Words that end in -ción are usually… | feminine | masculine | plural
      Sillas | ___ sillas son cómodas. | Las | Los | La` },
    { title: 'One & many', about: 'Use “un” and “una”, and make words plural.', tags: ['Plurals', 'Articles'], fill: `
      Perro | Tengo ___ perro. | un | una | unas
      Manzana | Quiero ___ manzana. | una | un | unos
      Amigos | Tengo ___ amigos en Lima. | unos | unas | una
      Gato | What is the plural of “gato”? | gatos | gates | gatoes
      Flor | What is the plural of “flor”? | flores | flors | floras
      Lápiz | What is the plural of “lápiz”? | lápices | lápizes | lápizs
      Papel | What is the plural of “papel”? | papeles | papels | papelos
      Rojo | Las casas son ___. | rojas | rojos | roja
      Grande | Los perros son ___. | grandes | grandos | grande
      Pez | What is the plural of “pez”? | peces | pezes | pezos
      Problema | Es ___ problema pequeño. | un | una | unas
      Verdes | Los árboles son ___. | verdes | verdos | verde` },
    { title: 'Verbs that end in -ar', about: 'Say what you and others do.', tags: ['Present tense', '-ar'], fill: `
      Hablar | Yo ___ con mi madre. | hablo | habla | hablan
      Estudiar | Tú ___ mucho. | estudias | estudia | estudio
      Cantar | Ella ___ muy bien. | canta | canto | cantas
      Trabajar | Nosotros ___ en casa. | trabajamos | trabajan | trabajas
      Bailar | Ellos ___ salsa. | bailan | baila | bailamos
      Comprar | Yo ___ pan. | compro | compra | compras
      Escuchar | ¿Tú ___ música? | escuchas | escucho | escuchan
      Caminar | Ana y yo ___ al parque. | caminamos | caminan | camina
      Cocinar | Mi padre ___ hoy. | cocina | cocino | cocinan
      Mirar | Los niños ___ la televisión. | miran | mira | miras
      Usted | ¿Usted ___ inglés? | habla | hablas | hablo
      Llegar | El tren ___ a las dos. | llega | llego | llegan` },
    { title: 'Verbs that end in -er & -ir', about: 'Eat, drink, read, live and write.', tags: ['Present tense', '-er / -ir'], fill: `
      Comer | Yo ___ a la una. | como | come | comen
      Beber | Ella ___ agua. | bebe | bebo | beben
      Leer | Nosotros ___ el libro. | leemos | leen | lee
      Vivir | Yo ___ en México. | vivo | vive | vives
      Escribir | Tú ___ una carta. | escribes | escribe | escribo
      Abrir | Él ___ la puerta. | abre | abro | abren
      Vivir | Nosotros ___ aquí. | vivimos | vivemos | viven
      Aprender | Ellos ___ español. | aprenden | aprende | aprendes
      Correr | ¿Tú ___ por la mañana? | corres | corre | corro
      Vender | La tienda ___ flores. | vende | vendo | vendes
      Recibir | Yo ___ muchos mensajes. | recibo | recibe | reciben
      Comprender | ¿Ustedes ___? | comprenden | comprendes | comprendo` },
    { title: 'I have & there is', about: 'Use “tener” and “hay” in simple sentences.', tags: ['Tener', 'Hay'], fill: `
      Tener | Yo ___ dos hermanos. | tengo | tiene | tienes
      Tener | ¿Tú ___ tiempo? | tienes | tengo | tienen
      Tener | Mi abuela ___ un jardín. | tiene | tengo | tienen
      Tener | Nosotros ___ un perro. | tenemos | tienen | tengo
      Hay | What does “hay” mean? | there is / there are | he has | today
      Hay | ___ tres libros en la mesa. | Hay | Son | Tiene
      Hay | ¿___ un baño aquí? | Hay | Está | Es
      ¿Cuántos? | ¿Cuántos años ___ ella? | tiene | es | está
      No hay | What does “No hay leche” mean? | There is no milk | I don’t like milk | It isn’t milk
      Miedo | What does “Tengo miedo” mean? | I’m afraid | I’m angry | I’m lucky
      Prisa | What does “Tengo prisa” mean? | I’m in a hurry | I’m in prison | I’m tired
      Tener | Mis padres ___ una casa. | tienen | tiene | tenemos` },
    { title: 'Question words', about: 'Ask who, what, where, when and why.', tags: ['Questions', 'Conversation'], fill: `
      Where? | ¿___ vives? | Dónde | Quién | Cuándo
      Who? | ¿___ es esa mujer? | Quién | Cuánto | Dónde
      When? | ¿___ es tu cumpleaños? | Cuándo | Quién | Cuál
      What? | ¿___ haces hoy? | Qué | Quién | Cuántos
      How? | ¿___ está tu madre? | Cómo | Qué | Cuál
      Why? | ¿___ estudias español? | Por qué | Quién | Cuál
      How many? | ¿___ gatos tienes? | Cuántos | Cuánta | Cuánto
      How many? | ¿___ personas hay? | Cuántas | Cuántos | Cuánta
      Which? | ¿___ es tu color favorito? | Cuál | Quién | Dónde
      Porque | Someone asks “¿Por qué?” How does the answer start? | Porque… | Por qué… | Para quién…
      ¿Adónde? | What does “¿Adónde vas?” ask? | Where are you going? | Where are you from? | When are you going?
      ¿De quién? | What does “¿De quién es?” ask? | Whose is it? | Who is it? | What is it about?` },
    { title: 'A1 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Presentarse | Hola, ___ Carlos. | me llamo | te llamas | se llama
      De | Soy ___ Chile. | de | en | a
      Estar | Hoy ___ cansada. | estoy | soy | tengo
      Ser | Nosotros ___ hermanos. | somos | estamos | tenemos
      La hora | ___ las diez. | Son | Es | Está
      La hora | ___ la una. | Es | Son | Hay
      Color | La camisa es ___. | blanca | blanco | blancos
      Plural | Tengo dos ___. | lápices | lápiz | lápizes
      Verbo | Mis amigos ___ en Bogotá. | viven | vive | vivimos
      Hay | En mi calle ___ un parque. | hay | es | son
      Tú o usted | You meet your friend’s grandmother. What do you ask? | ¿Cómo está usted? | ¿Qué onda? | ¿Cómo estás, tú?
      Despedida | It is late and you are leaving a party. You say… | ¡Buenas noches! | ¡Buenos días! | ¡Bienvenidos!
      Octubre | Which month comes after “octubre”? | noviembre | septiembre | diciembre
      Abrigo | When do you need “un abrigo”? | en invierno | en verano | en la playa` }
  ],

  /* ==================== A2 ==================== */
  [
    { title: 'Jobs', about: 'Say what people do for a living.', tags: ['Work', 'Words'], words: `
      el médico = doctor; la enfermera = nurse; el abogado = lawyer; el cocinero = cook; el mesero = waiter; el bombero = firefighter; el cartero = mail carrier; la peluquera = hairdresser;
      el carpintero = carpenter; el ingeniero = engineer; la periodista = journalist; el granjero = farmer; el panadero = baker; la escritora = writer; el conductor = driver; el vendedor = salesperson` },
    { title: 'Places in town', about: 'Find your way to the right building.', tags: ['City', 'Words'], words: `
      el mercado = market; la iglesia = church; la biblioteca = library; el correo = post office; el ayuntamiento = town hall; la panadería = bakery; la carnicería = butcher’s shop; el parque = park;
      la plaza = square; el puente = bridge; el cine = movie theater; la playa = beach; la comisaría = police station; la gasolinera = gas station; el aeropuerto = airport; el semáforo = traffic light` },
    { title: 'The weather', about: 'Chat about sun, rain and snow.', tags: ['Weather', 'Words'], words: `
      hace sol = it’s sunny; hace viento = it’s windy; hace fresco = it’s cool; está nublado = it’s cloudy; está nevando = it’s snowing; la lluvia = rain; la nieve = snow; la tormenta = storm;
      el relámpago = lightning; el trueno = thunder; la niebla = fog; el cielo = sky; la nube = cloud; el hielo = ice; el pronóstico = forecast; el arcoíris = rainbow` },
    { title: 'Free time', about: 'Share your hobbies and favorite sports.', tags: ['Hobbies', 'Words'], words: `
      nadar = to swim; pescar = to fish; dibujar = to draw; pintar = to paint; montar en bicicleta = to ride a bike; tocar la guitarra = to play the guitar; jugar al ajedrez = to play chess; acampar = to camp;
      patinar = to skate; esquiar = to ski; sacar fotos = to take photos; tejer = to knit; coleccionar = to collect; pasear = to go for a walk; ganar = to win; perder = to lose` },
    { title: 'Useful verbs', about: 'Pick up actions you need every day.', tags: ['Verbs', 'Words'], words: `
      buscar = to look for; encontrar = to find; ayudar = to help; esperar = to wait; empezar = to begin; terminar = to finish; olvidar = to forget; recordar = to remember;
      llevar = to carry; traer = to bring; pagar = to pay; limpiar = to clean; romper = to break; mostrar = to show; prestar = to lend; enseñar = to teach` },
    { title: 'Moods & feelings', about: 'Say how you and others feel.', tags: ['Feelings', 'Words'], words: `
      contento = happy; triste = sad; enojado = angry; nervioso = nervous; cansado = tired; preocupado = worried; emocionado = excited; aburrido = bored;
      asustado = scared; sorprendido = surprised; orgulloso = proud; celoso = jealous; tranquilo = calm; avergonzado = embarrassed; enamorado = in love; solo = lonely` },
    { title: 'Kitchen & chores', about: 'Cook, set the table and tidy up.', tags: ['Home', 'Words'], words: `
      la cuchara = spoon; el tenedor = fork; el cuchillo = knife; el plato = plate; el vaso = glass; la taza = cup; la olla = pot; la sartén = frying pan;
      el horno = oven; la nevera = fridge; barrer = to sweep; planchar = to iron; cocinar = to cook; lavar los platos = to wash the dishes; sacar la basura = to take out the trash; poner la mesa = to set the table` },
    { title: 'Phones & computers', about: 'Get online in Spanish.', tags: ['Technology', 'Words'], words: `
      la pantalla = screen; el teclado = keyboard; el ratón = mouse; la contraseña = password; el correo electrónico = email; el archivo = file; la red = network; el enlace = link;
      el mensaje = message; el cargador = charger; descargar = to download; borrar = to delete; guardar = to save; encender = to turn on; apagar = to turn off; compartir = to share` },
    { title: 'Verbs that change inside', about: 'Handle e→ie, o→ue and e→i.', tags: ['Stem changes', 'Present tense'], fill: `
      Querer | Yo ___ un café. | quiero | quero | quiere
      Poder | ¿Tú ___ venir? | puedes | podes | puede
      Pensar | Ella ___ en su familia. | piensa | pensa | pienso
      Dormir | Los niños ___ ocho horas. | duermen | dormen | duerme
      Pedir | Yo ___ la sopa. | pido | pedo | pide
      Jugar | Mi hermano ___ al fútbol. | juega | juga | juego
      Querer | Nosotros ___ salir. | queremos | quieremos | quieren
      Volver | ¿A qué hora ___ tú? | vuelves | volves | vuelve
      Cerrar | La tienda ___ a las seis. | cierra | cerra | cierro
      Servir | El mesero ___ la comida. | sirve | serve | sirvo
      Dormir | Nosotros ___ poco. | dormimos | duermimos | duermen
      Costar | Los zapatos ___ mucho. | cuestan | costan | cuesta` },
    { title: 'Irregular “yo” forms', about: 'Learn salgo, pongo, conozco and friends.', tags: ['Irregular verbs', 'Present tense'], fill: `
      Salir | Yo ___ a las ocho. | salgo | salo | sale
      Poner | Yo ___ la mesa. | pongo | pono | pone
      Traer | Yo ___ el postre. | traigo | trao | trae
      Ver | Yo ___ una película. | veo | vo | ve
      Dar | Yo te ___ mi número. | doy | do | da
      Saber | Yo no ___ nadar. | sé | sabo | sabe
      Conocer | Yo ___ a tu primo. | conozco | conoco | conoce
      Decir | Yo ___ la verdad. | digo | dico | dice
      Venir | Yo ___ en autobús. | vengo | veno | viene
      Oír | Yo ___ un ruido. | oigo | oyo | oye
      Conducir | Yo ___ despacio. | conduzco | conduco | conduce
      Decir | ¿Qué ___ tú? | dices | digo | deces` },
    { title: 'Gustar & its friends', about: 'Say what you like, love and need.', tags: ['Gustar', 'Opinions'], fill: `
      Gustar | Me ___ el chocolate. | gusta | gustan | gusto
      Gustar | Nos ___ las películas. | gustan | gusta | gustamos
      A él | A Juan ___ gusta correr. | le | lo | se
      A ellos | A mis padres ___ gusta viajar. | les | los | le
      Encantar | What does “Me encanta” mean? | I love it | I sing it | I hate it
      Doler | Me ___ la cabeza. | duele | duelen | duelo
      Doler | Me ___ los pies. | duelen | duele | duelo
      Interesar | ¿Te ___ la historia? | interesa | interesas | interesan
      Faltar | What does “Me falta dinero” mean? | I’m short of money | I lost my money | I have enough money
      Nosotros | A nosotros ___ encanta el mar. | nos | nuestro | les
      Quedar | “Te queda bien” is said about… | clothes that suit you | a late bus | a good answer
      Tampoco | — No me gusta el frío. — A mí ___. | tampoco | también | nunca` },
    { title: 'Mine, yours & this one', about: 'Show who owns what and point things out.', tags: ['Possessives', 'Demonstratives'], fill: `
      Tú | ¿Dónde está ___ casa? | tu | tus | tú
      Nosotros | ___ hija se llama Eva. | Nuestra | Nuestro | Nosotras
      Ellos | ___ coche es rojo. | Su | Sus | Se
      Yo | ___ zapatos están sucios. | Mis | Mi | Míos
      Here | ___ libro es bueno. (this) | Este | Esta | Esto
      Here | ___ flores son bonitas. (these) | Estas | Estos | Esta
      There | ___ casa es cara. (that) | Esa | Ese | Eso
      Over there | ___ montañas están lejos. (those, over there) | Aquellas | Aquellos | Aquella
      Mío | El abrigo es ___. | mío | mía | mi
      Tuya | ¿Esta maleta es ___? | tuya | tuyo | tu
      Nuestros | Son ___ amigos. | nuestros | nuestras | nosotros
      Esto | ¿Qué es ___? (you don’t know what it is) | esto | este | esta` },
    { title: 'Plans & duties', about: 'Use “ir a”, “tener que” and “hay que”.', tags: ['Ir a', 'Tener que'], fill: `
      Ir a | Mañana yo ___ a estudiar. | voy | vas | va
      Ir a | ¿Qué ___ a hacer ustedes? | van | vamos | va
      Ir a | Ella va ___ cocinar. | a | de | que
      Tener que | Tengo ___ trabajar. | que | de | a
      Tener que | Nosotros ___ que salir ya. | tenemos | tienen | tengo
      Hay que | What does “Hay que esperar” mean? | We have to wait | There is hope | They are waiting
      Deber | Tú ___ dormir más. | debes | debe | debo
      Vamos a | What does “Vamos a comer” mean? | Let’s eat / we’re going to eat | We ate | We come to eat
      Querer | Quiero ___ médico. | ser | soy | estar
      Pensar | “Pienso ir a Perú” means… | I plan to go to Peru | I dream of Peru | I remember Peru
      Necesitar | Necesito ___ con usted. | hablar | hablo | hablando
      Poder | No puedo ___ hoy. | ir | voy | yendo` },
    { title: 'Where is it?', about: 'Place things with in, on, under and behind.', tags: ['Prepositions', 'Location'], fill: `
      On / in | El gato está ___ la silla. | en | a | de
      Under | El perro está ___ de la mesa. | debajo | encima | entre
      Behind | El jardín está ___ de la casa. | detrás | delante | entre
      On top | Las llaves están ___ de la mesa. | encima | dentro | detrás
      Inside | La ropa está ___ del armario. | dentro | fuera | debajo
      Near | Vivo ___ del centro. (near) | cerca | lejos | dentro
      Between | El banco está ___ la iglesia y el parque. | entre | sobre | hasta
      From… to… | Trabajo de lunes ___ viernes. | a | en | por
      Until | La tienda abre ___ las nueve de la noche. | hasta | desde | entre
      With me | ¿Vienes ___? | conmigo | con mí | con yo
      Without | Café ___ azúcar, por favor. (no sugar) | sin | con | por
      Opposite | What is the opposite of “delante de”? | detrás de | cerca de | dentro de` },
    { title: 'Bigger, better, the best', about: 'Compare people, places and things.', tags: ['Comparisons', 'Adjectives'], fill: `
      Más | Ana es más alta ___ Luis. | que | de | como
      Menos | Este libro es ___ caro que ese. (less) | menos | más | tan
      Tan | Soy tan alto ___ mi padre. | como | que | de
      Mejor | Tu idea es ___ que la mía. (better) | mejor | peor | bueno
      Peor | What is the opposite of “mejor”? | peor | mayor | menor
      Mayor | “Mi hermano mayor” is… | older than me | taller than me | my only brother
      Superlativo | Es la ciudad más grande ___ país. | del | que el | al
      Tanto | Tengo ___ trabajo como tú. | tanto | tan | tanta
      Tantas | No hay ___ personas como ayer. | tantas | tantos | tan
      Muy | El examen es ___ difícil. | muy | mucho | mucha
      -ísimo | What does “grandísimo” mean? | extremely big | not very big | the bigger one
      Menor | “Mi hermana menor” is… | younger than me | shorter than me | thinner than me` },
    { title: 'A2 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Rutina | Yo ___ despierto temprano. | me | te | se
      Pedir | Yo siempre ___ pescado. | pido | pide | pedo
      Gustar | A Marta le ___ los perros. | gustan | gusta | gusto
      Ir a | Nosotros ___ a viajar en julio. | vamos | van | voy
      Comparar | Mi casa es más pequeña ___ la tuya. | que | como | de
      Médico | A “médico” works in… | un hospital | una panadería | un banco
      Clima | “Está nublado” describes… | the sky | a person | the road
      Contraseña | Never share your ___. | contraseña | cuchara | nube
      Posesivo | ¿Son ___ llaves? (yours) | tus | tu | tuyo
      Tener que | ¿Tú ___ que trabajar hoy? | tienes | tiene | tengo
      Saber | No ___ dónde está. | sé | conozco | sabo
      Adjetivo | Mis tías son muy ___. | simpáticas | simpáticos | simpática
      Conmigo | ¿Quieres bailar ___? | conmigo | con yo | con mí
      Barrer | You need a broom to… | barrer | planchar | pagar` }
  ],

  /* ==================== B1 ==================== */
  [
    { title: 'Travel words', about: 'Get through airports, hotels and trips.', tags: ['Travel', 'Words'], words: `
      el equipaje = luggage; la aduana = customs; el asiento = seat; el pasillo = aisle; la puerta de embarque = boarding gate; el retraso = delay; el pasaporte = passport; la reserva = reservation;
      el huésped = guest; la habitación = room; el viaje = trip; el extranjero = foreigner; aterrizar = to land; despegar = to take off; alquilar = to rent; hacer la maleta = to pack` },
    { title: 'Nature', about: 'Describe mountains, rivers and everything green.', tags: ['Nature', 'Words'], words: `
      el bosque = forest; el río = river; el lago = lake; la montaña = mountain; el árbol = tree; la hoja = leaf; la hierba = grass; la arena = sand;
      la isla = island; la ola = wave; la selva = jungle; el desierto = desert; la estrella = star; la luna = moon; la tierra = earth; la cueva = cave` },
    { title: 'At the doctor', about: 'Explain what hurts and understand the advice.', tags: ['Health', 'Words'], words: `
      la fiebre = fever; la tos = cough; el resfriado = cold; la gripe = flu; el dolor = pain; la receta = prescription; la pastilla = pill; la herida = wound;
      la venda = bandage; la sangre = blood; el hueso = bone; el corazón = heart; estornudar = to sneeze; marearse = to get dizzy; mejorarse = to get better; descansar = to rest` },
    { title: 'What are they like?', about: 'Describe someone’s personality.', tags: ['Personality', 'Words'], words: `
      amable = kind; perezoso = lazy; trabajador = hardworking; tímido = shy; valiente = brave; egoísta = selfish; generoso = generous; terco = stubborn;
      gracioso = funny; serio = serious; honesto = honest; mentiroso = dishonest; educado = polite; grosero = rude; paciente = patient; travieso = mischievous` },
    { title: 'Parties & traditions', about: 'Celebrate birthdays, weddings and holidays.', tags: ['Culture', 'Words'], words: `
      la fiesta = party; el cumpleaños = birthday; la boda = wedding; el regalo = gift; la vela = candle; el globo = balloon; la Navidad = Christmas; el desfile = parade;
      los fuegos artificiales = fireworks; el brindis = toast; el invitado = guest; el disfraz = costume; la quinceañera = girl turning fifteen; la costumbre = custom; abrazar = to hug; celebrar = to celebrate` },
    { title: 'More useful verbs', about: 'Add verbs for real conversations.', tags: ['Verbs', 'Words'], words: `
      conseguir = to get; elegir = to choose; intentar = to try; dejar = to leave behind; seguir = to follow; prometer = to promise; mentir = to lie; explicar = to explain;
      crecer = to grow; mejorar = to improve; cambiar = to change; evitar = to avoid; compartir = to share; discutir = to argue; aconsejar = to advise; quejarse = to complain` },
    { title: 'Linking your story', about: 'Join sentences so a story flows.', tags: ['Connectors', 'Words'], words: `
      primero = first; luego = then; mientras = while; de repente = suddenly; por fin = at last; además = besides; sin embargo = however; por eso = that’s why;
      aunque = although; todavía = still; ya = already; casi = almost; al principio = at the beginning; a veces = sometimes; de nuevo = again; por ejemplo = for example` },
    { title: 'Yesterday: regular verbs', about: 'Say what you did with -é, -aste, -ó and more.', tags: ['Preterite', 'Regular'], fill: `
      Hablar | Ayer yo ___ con Marta. | hablé | hablo | habló
      Comprar | ¿Tú ___ pan ayer? | compraste | compras | compró
      Trabajar | Ella ___ el sábado. | trabajó | trabajé | trabaja
      Comer | Yo ___ paella anoche. | comí | comió | como
      Beber | Él ___ dos cafés. | bebió | bebí | bebe
      Vivir | Ellos ___ en Roma dos años. | vivieron | viven | vivió
      Salir | Nosotros ___ a las diez anoche. | salimos | salieron | saldremos
      Llegar | Yo ___ tarde ayer. | llegué | llegé | llegó
      Empezar | Yo ___ el curso en mayo pasado. | empecé | empezé | empezó
      Leer | Mi hija ___ el libro ayer. | leyó | leió | leí
      Buscar | Yo ___ las llaves ayer. | busqué | buscé | buscó
      Escribir | ¿Quién te ___ ayer? | escribió | escribí | escribe` },
    { title: 'Yesterday: irregular verbs', about: 'Learn fui, hice, tuve, dije and more.', tags: ['Preterite', 'Irregular'], fill: `
      Ir | Ayer nosotros ___ al cine. | fuimos | iremos | vamos
      Hacer | Él ___ la cena anoche. | hizo | hició | hice
      Estar | Yo ___ enferma la semana pasada. | estuve | esté | estuvo
      Poder | No ___ dormir anoche. (yo) | pude | podí | puedo
      Decir | Ellos ___ la verdad. | dijeron | dijieron | deciron
      Venir | ¿Tú ___ en tren ayer? | viniste | veniste | vino
      Traer | Ella ___ flores. | trajo | trayó | traje
      Dar | Mi tío me ___ un regalo. | dio | dó | di
      Poner | ¿Dónde ___ tú las llaves? | pusiste | poniste | puso
      Dormir | Mi hermano ___ mal. | durmió | dormió | dormí
      Pedir | Ella ___ una ensalada. | pidió | pedió | pedí
      Ser | La fiesta ___ increíble. | fue | fui | fueron` },
    { title: 'How things used to be', about: 'Describe childhood and old habits.', tags: ['Imperfect', 'Memories'], fill: `
      Vivir | De niña, yo ___ en el campo. | vivía | viviré | vivo
      Ir | Cada verano nosotros ___ a la playa. | íbamos | iremos | iban
      Ser | Mi abuelo ___ muy alto. | era | eres | soy
      Tener | Antes tú ___ el pelo largo. | tenías | tendrás | tenía
      Ver | De niños, los domingos ellos ___ a sus primos. | veían | vían | verán
      Hablar | De pequeña, mis padres me ___ en español. | hablaban | hablarán | hablabas
      Ser las… | ___ las ocho cuando llegaste. | Eran | Fue | Estaban
      Jugar | De pequeño yo ___ con trenes. | jugaba | jugaría | juegue
      Haber | ___ muchos árboles aquí antes. | Había | Habrá | Hubieron
      Soler | “Solía leer mucho” means… | I used to read a lot | I only read a lot | I started to read a lot
      Hacer | Ayer ___ mucho frío cuando salí. | hacía | hago | hacían
      Cada día | “Cada día” often signals which past tense? | the imperfect | the preterite | neither one` },
    { title: 'Preterite or imperfect?', about: 'Mix background and events like a storyteller.', tags: ['Preterite', 'Imperfect'], fill: `
      Llover | Llovía cuando nosotros ___. | salimos | salíamos | salgamos
      Leer | Yo ___ cuando llamaste. | leía | leí | leeré
      Conocer | “Conocí a Pedro en 2010” means… | I met Pedro in 2010 | I used to know Pedro | I forgot Pedro in 2010
      Ayer | Ayer ___ tres cartas. (yo) | escribí | escribía | escribiré
      Edad | Cuando ___ diez años, me mudé a Chile. | tenía | tuve | tengo
      De repente | De repente, alguien ___ a la puerta. | llamó | llamaba | llame
      Descripción | La casa ___ grande y azul. | era | eran | estaba
      Mientras | Mientras tú dormías, yo ___. | cocinaba | cocinaré | cocine
      Una vez | Una vez ___ un oso en el bosque. (yo) | vi | veía | veo
      Siempre | De niños siempre ___ aquí. | jugábamos | jugaremos | juguemos
      Finalmente | Al final, ellos ___ el partido. | ganaron | ganaban | ganen
      Querer | “Quería un café, por favor” sounds… | polite | angry | childish` },
    { title: 'It, them & to me', about: 'Replace nouns with short pronouns.', tags: ['Pronouns', 'Objects'], fill: `
      La carta | ¿La carta? Ya ___ leí. | la | lo | le
      El pan | ¿El pan? ___ compré ayer. | Lo | La | Le
      Las llaves | No encuentro las llaves. ¿___ tienes tú? | Las | Los | Les
      A ella | ___ escribí un mensaje a Laura. | Le | La | Lo
      A ellos | ___ doy clases a los niños. | Les | Los | Las
      Me lo | — ¿Me das el libro? — Sí, ___ doy. | te lo | me lo | lo te
      Se | ¿El regalo? ___ lo di a mi madre. | Se | Le | La
      Llamar | Quiero ___. (call you) | llamarte | te llamar | llamarme
      Ayudar | ¿Puedes ___? (help me) | ayudarme | me ayudar | ayudarmi
      Esperar | Estoy ___. (waiting for him) | esperándolo | lo esperar | esperando a lo
      Nos | El profesor ___ explicó la lección a nosotros. | nos | les | nuestros
      Los | — ¿Viste a mis padres? — Sí, ___ vi. | los | les | las` },
    { title: 'Do this, don’t do that', about: 'Give instructions and friendly orders.', tags: ['Commands', 'Tú & usted'], fill: `
      Tú: hablar | ___ más despacio, por favor. (tú) | Habla | Hablas | Hablo
      Tú: venir | ¡___ aquí! (tú) | Ven | Vienes | Viene
      Tú: hacer | ___ la tarea. (tú) | Haz | Haces | Has
      Tú: decir | ___ la verdad. (tú) | Di | Dices | Dar
      Tú: poner | ___ la mesa. (tú) | Pon | Pones | Pone
      Usted: pasar | ___ usted, por favor. | Pase | Pasa | Pasas
      Usted: sentarse | ___, señor. | Siéntese | Siéntate | Se sienta
      No + tú | No ___ tarde. (llegar, tú) | llegues | llega | llegas
      No + tú | No ___ eso. (hacer, tú) | hagas | haz | haces
      No + tú | No te ___. (preocuparse) | preocupes | preocupas | preocupa
      Ustedes | ___ la puerta, chicos. (cerrar) | Cierren | Cierran | Cierras
      Dímelo | What does “Dímelo” mean? | Tell it to me | Give it to me | Do it for me` },
    { title: 'Tomorrow & someday', about: 'Make predictions and promises with the future.', tags: ['Future', 'Predictions'], fill: `
      Hablar | Mañana ___ con ella. (yo) | hablaré | hablé | hablaría
      Llegar | El tren ___ a las seis mañana. | llegará | llegó | llegaba
      Tener | Nosotros ___ tiempo mañana. | tendremos | teneremos | tuvimos
      Hacer | ¿Qué ___ tú el lunes próximo? | harás | hacerás | hiciste
      Poder | No ___ ir mañana. (yo) | podré | poderé | pude
      Venir | Ellos ___ en enero próximo. | vendrán | venirán | vinieron
      Salir | Yo ___ temprano mañana. | saldré | saliré | salí
      Decir | Te lo ___ luego. (yo) | diré | deciré | dije
      Haber | Mañana ___ una fiesta. | habrá | haberá | hubo
      ¿Será? | “¿Dónde estará Juan?” often means… | I wonder where Juan is | Juan was somewhere | Juan must leave
      Vivir | Algún día ___ en la costa. (nosotros) | viviremos | vivíamos | viviéramos
      Dentro de | “Dentro de una hora” means… | in an hour | an hour ago | for an hour` },
    { title: 'Por or para?', about: 'Choose the right “for” every time.', tags: ['Por', 'Para'], fill: `
      Gift | Estas flores son ___ mi madre. | para | por | en
      Reason | Llegué tarde ___ el tráfico. | por | para | a
      Purpose | Estudio ___ aprender. | para | por | que
      Exchange | Pagué diez euros ___ el libro. | por | para | a
      Deadline | Lo necesito ___ el viernes. | para | por | de
      Through | Paseamos ___ el parque. | por | para | de
      Destination | Salimos ___ Madrid mañana. | para | por | en
      Duration / time of day | Estudio ___ la mañana. | por | para | a
      By phone | Hablamos ___ teléfono. | por | para | de
      Opinion | ___ mí, es una buena idea. | Para | Por | A
      Employer | Trabaja ___ una empresa grande. | para | desde | hacia
      Fixed phrase | ___ favor, siéntate. | Por | Para | De` },
    { title: 'B1 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Pasado | El verano pasado ___ a Perú. (nosotros) | fuimos | vamos | iremos
      Hábito | De niño, siempre ___ temprano. (yo) | me acostaba | me acosté | me acostaré
      Futuro | Te ___ mañana. (yo) | llamaré | llamé | llamaba
      Mandato | No ___ eso, por favor. (decir, tú) | digas | dices | di
      Pronombre | ¿Las fotos? Te ___ mando hoy. | las | los | les
      Por / para | Gracias ___ venir. | por | para | de
      Por / para | Este vaso es ___ el agua. | para | por | a
      Deseo | Espero que ___ pronto. (volver, tú) | vuelvas | vuelves | volverás
      Aduana | At “la aduana” an officer may… | check your bags | cut your hair | serve you lunch
      Terco | Someone “terco”… | won’t change their mind | tells good jokes | is always early
      Receta | You take “una receta” to… | la farmacia | la aduana | la boda
      Condicional | ¿Te ___ salir conmigo? (would you like) | gustaría | gusten | gustaba
      De repente | What does “de repente” mean? | suddenly | slowly | repeatedly
      Había | ___ una vez una princesa… | Había | Estaba | Tenía` }
  ],

  /* ==================== B2 ==================== */
  [
    { title: 'The environment', about: 'Discuss the planet and how to protect it.', tags: ['Environment', 'Words'], words: `
      el medio ambiente = environment; el cambio climático = climate change; la contaminación = pollution; la sequía = drought; la inundación = flood; el incendio = fire; los residuos = waste; reciclar = to recycle;
      la energía solar = solar power; el combustible = fuel; la especie = species; proteger = to protect; desperdiciar = to waste; la cosecha = harvest; el terremoto = earthquake; sembrar = to plant` },
    { title: 'Money matters', about: 'Handle banks, bills and budgets.', tags: ['Money', 'Words'], words: `
      ahorrar = to save; gastar = to spend; el préstamo = loan; la deuda = debt; los impuestos = taxes; la factura = bill; el presupuesto = budget; el cajero automático = ATM;
      la moneda = coin; el billete = banknote; la ganancia = profit; la pérdida = loss; invertir = to invest; el seguro = insurance; la hipoteca = mortgage; la rebaja = discount` },
    { title: 'Society & politics', about: 'Follow debates about how we live together.', tags: ['Society', 'Words'], words: `
      el gobierno = government; el ciudadano = citizen; la ley = law; el derecho = right; el alcalde = mayor; la huelga = strike; la manifestación = demonstration; la igualdad = equality;
      la pobreza = poverty; el partido = party; la guerra = war; la paz = peace; la frontera = border; el refugiado = refugee; apoyar = to support; exigir = to demand` },
    { title: 'The digital world', about: 'Talk about apps, privacy and life online.', tags: ['Technology', 'Words'], words: `
      las redes sociales = social media; el usuario = user; la privacidad = privacy; el desarrollo = development; la herramienta = tool; el dispositivo = device; la nube = cloud; el pirata informático = hacker;
      la inteligencia artificial = artificial intelligence; el buscador = search engine; suscribirse = to subscribe; actualizar = to update; publicar = to post; bloquear = to block; la copia de seguridad = backup; inalámbrico = wireless` },
    { title: 'Arts & culture', about: 'Share your view of books, films and shows.', tags: ['Culture', 'Words'], words: `
      la obra de teatro = play; el escenario = stage; la novela = novel; el cuento = short story; el poema = poem; la pintura = painting; la escultura = sculpture; la exposición = exhibition;
      el personaje = character; la trama = plot; el guion = script; el estreno = premiere; el público = audience; el éxito = success; el fracaso = failure; la banda sonora = soundtrack` },
    { title: 'Crime & justice', about: 'Understand crime news and detective stories.', tags: ['News', 'Words'], words: `
      el ladrón = thief; el robo = robbery; el testigo = witness; el juez = judge; el juicio = trial; la cárcel = prison; el delito = crime; la multa = fine;
      la prueba = evidence; el sospechoso = suspect; culpable = guilty; inocente = innocent; la víctima = victim; detener = to arrest; investigar = to investigate; confesar = to confess` },
    { title: 'Relationships', about: 'Talk about friends, love and falling out.', tags: ['People', 'Words'], words: `
      llevarse bien = to get along; enamorarse = to fall in love; casarse = to get married; divorciarse = to get divorced; confiar = to trust; pelearse = to fight; reconciliarse = to make up; extrañar = to miss;
      la pareja = couple; el compromiso = commitment; la amistad = friendship; los celos = jealousy; el apoyo = support; la confianza = trust; perdonar = to forgive; engañar = to deceive` },
    { title: 'Verbs for big ideas', about: 'Express thoughts, causes and results.', tags: ['Verbs', 'Words'], words: `
      lograr = to achieve; desarrollar = to develop; aumentar = to increase; reducir = to reduce; demostrar = to prove; sugerir = to suggest; rechazar = to reject; aceptar = to accept;
      influir = to influence; depender = to depend; convencer = to convince; suponer = to suppose; negar = to deny; advertir = to warn; averiguar = to find out; enfrentar = to face` },
    { title: 'Have you ever…?', about: 'Share experiences with the present perfect.', tags: ['Present perfect', 'Participles'], fill: `
      Viajar | Yo ___ a Cuba dos veces. | he viajado | ha viajado | he viajando
      Ver | ¿___ esta película? (tú) | Has visto | Has veído | Ha visto
      Decir | Nunca lo he ___. | dicho | decido | diciendo
      Abrir | Han ___ una tienda nueva. | abierto | abrido | abriendo
      Romper | Se ha ___ el vaso. | roto | rompido | rompiendo
      Poner | ¿Dónde has ___ las llaves? | puesto | ponido | poniendo
      Morir | Su perro ha ___. | muerto | morido | muriendo
      Todavía | ___ no hemos comido. | Todavía | Ya que | Siempre que
      Levantarse | Hoy ___ tarde. (yo) | me he levantado | he me levantado | me ha levantado
      Ser | Siempre ___ amigos. (nosotros) | hemos sido | hemos sidos | han sido
      Resolver | Hemos ___ el problema. | resuelto | resolvido | resolviendo
      Alguna vez | What does “¿Alguna vez has…?” ask? | whether you have ever… | when you will… | how often you must…` },
    { title: 'Wishes & requests', about: 'Say what you want others to do.', tags: ['Subjunctive', 'Wishes'], fill: `
      Querer que | Quiero que tú ___ la verdad. | digas | dices | decir
      Esperar que | Espero que ellos ___ pronto. | vengan | vienen | vendrán
      Pedir que | Te pido que me ___. | ayudes | ayudas | ayudar
      Recomendar que | Le recomiendo que ___ el pescado. | pruebe | prueba | probar
      Preferir que | Prefiero que nosotros ___ ahora. | salgamos | salimos | salir
      Sin cambio | Quiero ___ temprano. (I want to leave) | salir | que salgo | salga
      Ojalá | Ojalá ___ sol mañana. | haga | hace | hacer
      Es necesario que | Es necesario que tú ___ paciencia. | tengas | tienes | tener
      Dejar que | Deja que los niños ___. | jueguen | juegan | jugar
      Prohibir que | Prohíben que la gente ___ aquí. | fume | fuma | fumará
      Insistir en que | Insisto en que tú ___ algo. (I want you to) | comas | comes | comer
      ¡Que…! | “¡Que descanses!” means… | Have a good rest! | You are resting! | Stop resting!` },
    { title: 'Doubt & emotion', about: 'React to news and show uncertainty.', tags: ['Subjunctive', 'Reactions'], fill: `
      Dudar que | Dudo que él lo ___. | sepa | sabe | sabrá
      Alegrarse de que | Me alegro de que ___ aquí. (tú) | estés | estás | estar
      Es posible que | Es posible que ___ mañana. | nieve | nieva | nevará
      Es cierto que | Es cierto que él ___ mucho. | trabaja | trabaje | trabajara
      No es cierto que | No es cierto que ellos ___ ricos. | sean | son | serán
      Temer que | Temo que no ___ tiempo. | haya | hay | habrá
      Sorprender que | Me sorprende que no lo ___. (tú) | conozcas | conoces | conocer
      Estar seguro | Estoy seguro de que Ana ___. | viene | venga | viniera
      Es raro que | Es raro que ella no ___. | conteste | contesta | contestar
      Sentir que | Siento que ___ enfermo. (I’m sorry you’re ill) | estés | estar | estarás
      Tal vez | “Tal vez venga” means the speaker is… | not sure | certain | angry
      Molestar que | Me molesta que la gente ___. | grite | grita | gritar` },
    { title: 'If I were you…', about: 'Imagine other lives with “si”.', tags: ['If clauses', 'Conditional'], fill: `
      Real | Si tengo tiempo mañana, te ___. | llamaré | llamara | llamado
      Imaginario | Si ___ rico, viajaría siempre. | fuera | soy | sería
      Imaginario | Si vivieras aquí, ___ cada día. | nos veríamos | nos vimos | nos veremos
      Imaginario | Si ___ alas, volaría. (yo) | tuviera | tengo | tendría
      Pasado | Si hubieras estudiado, ___ aprobado. | habrías | habías | has
      Pasado | Si ___ antes, habrías visto a Eva. | hubieras llegado | llegas | habrías llegado
      Real | Si llueve, no ___. | salimos | saliéramos | salido
      Consejo | Yo que tú, no lo ___. | haría | hice | haya hecho
      Imaginario | ¿Qué harías si ___ la lotería? | ganaras | ganas | ganarías
      Nunca | Right after “si” in an “if” clause, you normally don’t use… | the present subjunctive | the present indicative | the past subjunctive
      Imaginario | Si ___ cantar, sería famoso. (yo) | supiera | sé | sabría
      Cortesía | “Si pudiera ayudarme…” sounds… | very polite | impatient | sarcastic` },
    { title: 'It is said that…', about: 'Use “se” and the passive like the news does.', tags: ['Passive', 'Se'], fill: `
      Se dice | What does “Se dice que…” mean? | People say that… | He says that… | Tell yourself that…
      Vender | Se ___ pisos. | venden | vende | vendemos
      Alquilar | Se ___ habitación. | alquila | alquilan | alquilar
      Prohibir | Se ___ fumar. | prohíbe | prohíben | prohibido
      Construir | El puente fue ___ en 1900. | construido | construida | construyendo
      Escribir | Las cartas fueron ___ por ella. | escritas | escritos | escrito
      Por | El cuadro fue pintado ___ Goya. | por | para | de
      Necesitar | Se ___ camareros. | necesitan | necesito | necesitar
      Comer | En España se ___ tarde. | come | comen | comer
      Abrir | Las puertas se ___ a las nueve. | abren | abre | abrimos
      Robar | “Me robaron el móvil” means… | My phone was stolen | I stole a phone | They robbed a phone shop
      Saber | Ya se ___ quién ganó. | sabe | saben | saber` },
    { title: 'He said, she said', about: 'Report what other people told you.', tags: ['Reported speech', 'Tenses'], fill: `
      “Estoy cansado” | Dijo que ___ cansado. | estaba | esté | estar
      “Iré mañana” | Dijo que ___ al día siguiente. | iría | iré | vaya
      “He comido” | Dijo que ___ comido. | había | haya | habré
      “Ven” | Me dijo que ___. | viniera | vine | venir
      “¿Tienes hambre?” | Me preguntó ___ tenía hambre. | si | que | cual
      “¿Dónde vives?” | Me preguntó dónde ___. | vivía | viva | vivir
      “Mañana” | In reported speech, “mañana” often becomes… | al día siguiente | anteayer | hoy mismo
      “Ayer” | In reported speech, “ayer” often becomes… | el día anterior | al día siguiente | pasado mañana
      “No lo hagas” | Me pidió que no lo ___. | hiciera | hice | haría
      Contar | “Me contó que se iba” means… | He told me he was leaving | He counted as he left | He told me to leave
      “Llueve” | Dice que ___. (she’s saying it now) | llueve | lloviera | llover
      Aquí | In reported speech, “aquí” often becomes… | allí | así | ayer` },
    { title: 'Verbs & their prepositions', about: 'Dream with, think in, depend of… and get them right.', tags: ['Prepositions', 'Verbs'], fill: `
      Soñar | Soñé ___ mi abuela. | con | de | en
      Pensar | Pienso ___ ti. | en | a | por
      Casarse | Se casó ___ un músico. | con | a | de
      Enamorarse | Se enamoró ___ ella. | de | con | en
      Acordarse | No me acuerdo ___ su nombre. | de | a | con
      Insistir | Insistió ___ pagar. | en | de | a
      Dejar | Dejó ___ fumar. | de | a | en
      Tratar | Trato ___ entenderlo. (I try to) | de | en | con
      Contar | Puedes contar ___ nosotros. | con | de | en
      Ayudar | Me ayudó ___ mover la mesa. | a | de | en
      Quejarse | Se quejan ___ el ruido. | por | en | a
      Volver | “Volvió a llamar” means… | He or she called again | He or she returned the call | He or she stopped calling
      Consistir | El trabajo consiste ___ leer. | en | de | con` },
    { title: 'B2 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Opinión | No pienso que ___ justo. | sea | es | será
      Experiencia | Nunca ___ caviar. (yo) | he comido | he comiendo | ha comido
      Imaginar | Si ___ más joven, lo haría. (yo) | fuera | soy | sería
      Preposición | Sueño ___ viajar. | con | en | a
      Pasiva | La novela fue ___ en 1967. | publicada | publicado | publicando
      Ayer dijo… | Dijo que ___ ocupada. | estaba | esté | estar
      Sequía | “Una sequía” is a lack of… | rain | money | time
      Huelga | Workers “en huelga”… | have stopped working | work at night | got a raise
      Testigo | “Un testigo”… | saw what happened | wrote the law | stole the money
      Trama | “La trama” of a film is its… | plot | price | music
      Deseo | Ojalá ___ venir. (tú) | puedas | puedes | poder
      Ahorrar | What is the opposite of “ahorrar”? | gastar | guardar | contar
      Rechazar | What is the opposite of “rechazar”? | aceptar | negar | romper
      Actualizar | You “actualizas” an app to get… | the newest version | your money back | a new phone` }
  ],

  /* ==================== C1 ==================== */
  [
    { title: 'Academic words', about: 'Read and write essays with confidence.', tags: ['Academic', 'Words'], words: `
      el ensayo = essay; la investigación = research; el hallazgo = finding; la hipótesis = hypothesis; el marco teórico = theoretical framework; la fuente = source; la cita = quotation; el resumen = summary;
      el enfoque = approach; la muestra = sample; el análisis = analysis; señalar = to point out; abordar = to tackle; plantear = to pose; concluir = to conclude; sostener = to maintain` },
    { title: 'Finer feelings', about: 'Go beyond happy and sad.', tags: ['Emotions', 'Words'], words: `
      la nostalgia = nostalgia; el agobio = feeling overwhelmed; la ternura = tenderness; el rencor = resentment; la envidia = envy; el alivio = relief; la angustia = anguish; el asombro = amazement;
      el remordimiento = remorse; la vergüenza = shame; el orgullo = pride; la esperanza = hope; el desprecio = contempt; la ilusión = excitement; el aburrimiento = boredom; la soledad = loneliness` },
    { title: 'Business Spanish', about: 'Negotiate, plan and close the deal.', tags: ['Business', 'Words'], words: `
      el acuerdo = agreement; la competencia = competition; el proveedor = supplier; el cliente = client; la sede = headquarters; la junta = board; el socio = partner; las acciones = shares;
      la marca = brand; el lanzamiento = launch; la oferta = offer; la demanda = demand; negociar = to negotiate; contratar = to hire; la sucursal = branch; el rendimiento = performance` },
    { title: 'Science & health', about: 'Follow a documentary without subtitles.', tags: ['Science', 'Words'], words: `
      la vacuna = vaccine; el cerebro = brain; la célula = cell; el tratamiento = treatment; el ensayo clínico = clinical trial; la enfermedad = illness; el descubrimiento = discovery; el científico = scientist;
      la gravedad = gravity; el peso = weight; la temperatura = temperature; la cirugía = surgery; el pulmón = lung; el hígado = liver; los riñones = kidneys; prevenir = to prevent` },
    { title: 'Precise verbs', about: 'Swap “hacer” and “decir” for sharper choices.', tags: ['Verbs', 'Words'], words: `
      afirmar = to state; susurrar = to whisper; murmurar = to mutter; presumir = to show off; regañar = to scold; suplicar = to beg; vislumbrar = to glimpse; hojear = to leaf through;
      tropezar = to trip; arrastrar = to drag; rozar = to brush against; aferrarse = to cling; fingir = to pretend; ceder = to give in; acudir = to turn up; rehusar = to refuse` },
    { title: 'Subtle personalities', about: 'Describe people with nuance.', tags: ['Personality', 'Words'], words: `
      astuto = cunning; ingenuo = naive; humilde = humble; arrogante = arrogant; cauteloso = cautious; imprudente = reckless; testarudo = stubborn; sensato = sensible;
      sensible = sensitive; entrañable = endearing; mezquino = petty; exigente = demanding; reservado = reserved; hablador = talkative; despistado = absent-minded; perspicaz = insightful` },
    { title: 'Words that go together', about: 'Use the verb that a native speaker would.', tags: ['Collocations', 'Words'], words: `
      tomar una decisión = to make a decision; prestar atención = to pay attention; dar un paseo = to take a walk; hacer una pregunta = to ask a question; echar una siesta = to take a nap; correr un riesgo = to run a risk; guardar un secreto = to keep a secret; poner a prueba = to put to the test;
      dar las gracias = to say thank you; hacer cola = to stand in line; tener éxito = to be successful; llamar la atención = to stand out; perder el tiempo = to waste time; ponerse de acuerdo = to reach an agreement; cometer un error = to make a mistake; sacar provecho = to benefit` },
    { title: 'Idioms for grown-ups', about: 'Sound natural with colorful expressions.', tags: ['Idioms', 'Words'], words: `
      estar hecho polvo = to be exhausted; no tener pelos en la lengua = to speak bluntly; tirar la toalla = to give up; ir al grano = to get to the point; hacer la vista gorda = to turn a blind eye; quedarse de piedra = to be stunned; dar en el clavo = to hit the nail on the head; estar entre la espada y la pared = to be between a rock and a hard place;
      ser uña y carne = to be inseparable; matar dos pájaros de un tiro = to kill two birds with one stone; ponerse las pilas = to get one’s act together; irse por las ramas = to beat around the bush; buscarle tres pies al gato = to overcomplicate things; consultarlo con la almohada = to sleep on it; costar un riñón = to cost a fortune; tener mala leche = to be mean` },
    { title: 'Verb pairs with a twist', about: 'Use “llevar”, “seguir”, “acabar” and more.', tags: ['Periphrases', 'Aspect'], fill: `
      Llevar | ___ tres años estudiando español. (yo) | Llevo | Hace | Estoy
      Seguir | Ella sigue ___ en Lima. | viviendo | vivir | vivido
      Soler | ___ cenar tarde. (nosotros) | Solemos | Seguimos | Llevamos
      Estar a punto de | “Está a punto de llover” means… | It’s about to rain | It has just rained | It never rains
      Romper a | “Rompió a llorar” means… | He or she burst into tears | He or she stopped crying | He or she broke something
      Acabar | Acabó ___ aceptar. (ended up accepting) | por | de | en
      Ir | Vamos ___ poco a poco. | mejorando | mejorar | mejorado
      Dejar de | No dejes ___ llamarme. | de | a | en
      Llevar sin | “Llevo un mes sin fumar” means… | I haven’t smoked for a month | I will quit in a month | I smoke once a month
      Venir | “Vengo diciéndolo desde hace años” stresses… | repetition up to now | a single moment | a future plan
      Echar a | “Echó a correr” means… | He or she started running | He or she was thrown out | He or she got tired
      Dar por | Dieron la reunión ___ terminada. | por | para | en
      Volver a | Which phrase means “to do it again”? | volver a hacerlo | dejar de hacerlo | acabar de hacerlo` },
    { title: 'Which, whose & where', about: 'Build longer sentences with relative words.', tags: ['Relatives', 'Structure'], fill: `
      Que | La casa ___ compré es vieja. | que | quien | cuya
      Quien | El hombre con ___ hablé es juez. | quien | cual | cuyo
      Lo que | No entiendo ___ dices. | lo que | que lo | el que
      Cuyo | Un país ___ capital es Quito. | cuya | cuyo | que su
      Donde | El pueblo ___ nací es pequeño. | donde | cuando | que
      Las cuales | Tiene dos hijas, ___ viven en Chile. | las cuales | los cuales | cuales
      El que | ___ mucho duerme, poco aprende. | El que | Lo que | Que
      En la que | La mesa en ___ escribo es antigua. | la que | lo que | el que
      Cuanto | Come ___ quieras. (as much as) | cuanto | cual | cuyo
      Como | Hazlo ___ te dije. | como | cual | lo que
      Cuyos | Es un autor ___ libros adoro. | cuyos | cuyo | cuyas
      Lo cual | “…, lo cual me sorprendió.” “Lo cual” refers to… | the whole idea before it | only the last noun | the speaker` },
    { title: 'Conditions without “si”', about: 'Set conditions in more elegant ways.', tags: ['Conditions', 'Subjunctive'], fill: `
      Como | Como no ___, me enfado. (a warning) | vengas | vienes | vendrás
      Siempre y cuando | Puedes ir siempre y cuando ___. | avises | avisas | avisarás
      A menos que | No iré a menos que tú ___. | vayas | vas | irás
      En caso de que | En caso de que ___, llama. | haya problemas | hay problemas | habrá problemas
      Con tal de | Haría todo con tal de ___. | ganar | gane | ganando
      De + infinitivo | De ___ rico, viajaría. | ser | siendo | sido
      Por si | Lleva abrigo por si ___ frío. | hace | haga | hacer
      A cambio de que | Te ayudo a cambio de que me ___. | invites | invitas | invitar
      Mientras | Mientras ___ aquí, respeta las reglas. (as long as) | vivas | vivirás | viviste
      Salvo que | “Salvo que” is closest to… | a menos que | siempre que | ya que
      Gerundio | “Estudiando así, aprobarás” means… | If you study like that, you’ll pass | You passed because you studied | Study, or you’ll pass
      Excepto si | Vendré, excepto si ___. | llueve | lluvia | llover` },
    { title: 'Even so…', about: 'Concede a point and still make yours.', tags: ['Concession', 'Contrast'], fill: `
      A pesar de | A pesar de ___ tarde, entró. | llegar | llegue | llegó
      A pesar de que | A pesar de que ayer ___, salimos. | llovía | lloviendo | llover
      Aunque | Aunque ___ mañana, iremos. (even if) | nieve | nevó | nevar
      Aun así | “Aun así” means… | even so | not yet | just like that
      Por muy | Por muy caro que ___, lo compraré. | sea | es | será
      Si bien | “Si bien es cierto…” means… | While it’s true… | If it’s all right… | It’s surely true…
      Y eso que | “No engorda, y eso que come mucho.” “Y eso que” means… | even though | because of that | and so
      Aun / Aún | Which sentence is correct? (still) | Aún no ha llegado. | Aun no ha llegado. | Aún no a llegado.
      Con lo que | “Con lo que me costó…” expresses… | how much effort it took | how cheap it was | what I bought it with
      Digan lo que digan | What does it mean? | Whatever they say | They say what they said | Tell them to say it
      Mal que | “Mal que te pese” means… | whether you like it or not | because you are heavy | when you feel ill
      Con todo | At the start of a sentence, “Con todo,” means… | nevertheless | altogether | with everyone` },
    { title: 'Tenses in harmony', about: 'Match verbs across long sentences.', tags: ['Sequence of tenses', 'Subjunctive'], fill: `
      Quería que | Quería que me lo ___. (tú) | dijeras | dirás | dices
      Me gustaría que | Me gustaría que ___ más. (tú) | leyeras | lees | leerás
      No creo que | No creo que ayer ___. (ellos) | vinieran | vienen | vendrán
      Es raro que | Es raro que aún no ___ llegado. (él) | haya | ha | habrá
      Dudaba que | Dudaba que ya ___ salido. (ellos) | hubieran | han | habrán
      Cuando | Me avisará cuando ___. (él) | termine | termina | terminará
      Cuando | Dijo que avisaría cuando ___. (él) | terminara | termina | terminará
      Buscaba | Buscaba un piso que ___ balcón. | tuviera | tendrá | tener
      Como si | Me miró como si no me ___. | conociera | conoce | conocerá
      Ojalá | Ojalá me lo ___ dicho antes. | hubieras | habías | habrías
      Para que | Lo expliqué para que lo ___. (ellos) | entendieran | entienden | entenderán
      Sin que | Se fue sin que yo ___ cuenta. | me diera | me di | me daré` },
    { title: 'Building words', about: 'Guess new words from their parts.', tags: ['Prefixes', 'Suffixes'], fill: `
      -ito | “Un ratito” is… | a little while | a small rat | a rat trap
      -azo | “Un portazo” is… | the slam of a door | a doorman | a large port
      -ón | “Un dormilón”… | sleeps a lot | sells beds | never sleeps
      Des- | “Deshacer” means… | to undo | to do well | to deserve
      In- | What is the opposite of “útil”? | inútil | desútil | anútil
      Im- | What is the opposite of “paciente”? | impaciente | inpaciente | despaciente
      -ez | What noun comes from “viejo”? | vejez | viejeza | viejidad
      -dad | What noun comes from “feliz”? | felicidad | felicidez | felizura
      -eza | What noun comes from “triste”? | tristeza | tristidad | tristez
      -ero | “Un zapatero” works with… | shoes | sapphires | soap
      Ante- | “Anteayer” is… | the day before yesterday | the day after tomorrow | last year
      Re- | In Argentina, “rebueno” means… | really good | good again | not so good
      Sobre- | “Sobrepasar” means… | to exceed | to go under | to pass by` },
    { title: 'Accents that matter', about: 'Tell apart words that differ by one accent.', tags: ['Spelling', 'Accents'], fill: `
      Tú / tu | ¿Es ___ hermano? | tu | tú | tus
      Él / el | Se lo dije a ___. | él | el | lo
      Mí / mi | Esto es para ___. | mí | mi | yo
      Té / te | ¿Quieres un ___? | té | te | ti
      Sé / se | No lo ___. | sé | se | cé
      Más / mas | Quiero ___ agua. | más | mas | maz
      Dé / de | Espero que me lo ___. (él) | dé | de | da
      Habló | “Hablo” is present. What is “habló”? | past, he or she | present, I | a command
      Papa | What is the difference between “papa” and “papá”? | potato or pope / dad | dad / mom | no difference
      Esdrújula | Which word always needs its accent? | música | casa | reloj
      Examen | Which plural is spelled correctly? | exámenes | examenes | examénes
      Canción | Which plural is spelled correctly? | canciones | canciónes | cáncion
      Continuo | “Continuó” means… | he or she continued | I continue | continuous` },
    { title: 'C1 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Ir al grano | “Ve al grano” means… | Get to the point | Go to the farm | Be patient
      Relativo | La mujer ___ hijo conoces es jueza. | cuyo | cuya | que su
      Concesión | Por más que ___ mañana, no lo lograré. (yo) | insista | insistí | insistir
      Perífrasis | Llevo dos horas ___. | esperando | esperar | esperado
      Condición | Te lo cuento con tal de que no lo ___. | repitas | repites | repetirás
      Tiempos | Me pidió que ___ silencio. (yo) | guardara | guardaré | guardo
      Colocación | ___ una decisión importante. (yo) | Tomé | Hice | Puse
      Sensible | “Sensible” in English is… | sensitive | sensible | sensational
      Sensato | Someone “sensato”… | has good judgment | cries easily | talks too much
      Proveedor | “Un proveedor”… | supplies goods | proves theories | drives a truck
      Alivio | “¡Qué alivio!” means… | What a relief! | How alive! | What a pity!
      Fingir | Someone who “finge”… | pretends | points | faints
      Tirar la toalla | If you “tiras la toalla”, you… | give up | do the laundry | go swimming
      Formal | Which is the most formal? | Le ruego que me disculpe. | Perdona, ¿eh? | ¡Uy, perdón!` }
  ],

  /* ==================== C2 ==================== */
  [
    { title: 'Elegant adjectives', about: 'Impress with rare and exact descriptions.', tags: ['Rich vocabulary', 'Words'], words: `
      parco = sparing; locuaz = chatty; taciturno = silent and gloomy; ufano = self-satisfied; fehaciente = irrefutable; exiguo = meager; prolijo = long-winded; lúgubre = dismal;
      sagaz = shrewd; pueril = childish; añejo = aged; indeleble = indelible; atónito = astonished; ecuánime = even-handed; pertinaz = persistent; insípido = tasteless` },
    { title: 'Literary nouns', about: 'Read novels and poems in the original.', tags: ['Literary', 'Words'], words: `
      el ocaso = sunset; el alba = dawn; la penumbra = half-light; el anhelo = longing; la dicha = bliss; el sosiego = calm; la quimera = pipe dream; el umbral = threshold;
      el sendero = path; la congoja = grief; el murmullo = murmur; la bruma = mist; el rostro = face; el vaivén = swaying; la huella = footprint; el abismo = abyss` },
    { title: 'Even more idioms', about: 'Collect expressions that surprise learners.', tags: ['Idioms', 'Words'], words: `
      dar gato por liebre = to rip someone off; estar como una cabra = to be crazy; ser pan de cada día = to be an everyday thing; no dar pie con bola = to get everything wrong; tener la sartén por el mango = to be in control; pedir peras al olmo = to ask the impossible; irse de la lengua = to let a secret slip; hacerse el sueco = to play dumb;
      poner los puntos sobre las íes = to make things perfectly clear; a otro perro con ese hueso = I don’t believe you; estar en Babia = to be daydreaming; hablar por los codos = to talk nonstop; ahogarse en un vaso de agua = to make a mountain out of a molehill; ver los toros desde la barrera = to watch from a safe distance; cortar por lo sano = to make a clean break; dormirse en los laureles = to rest on one’s laurels` },
    { title: 'Body idioms', about: 'Hands, eyes and elbows that mean something else.', tags: ['Idioms', 'Words'], words: `
      echar una mano = to lend a hand; tener buen ojo = to have a good eye; no pegar ojo = not to sleep a wink; estar hasta las narices = to be fed up; meter las narices = to be nosy; tener la cabeza en su sitio = to be level-headed; hacer de tripas corazón = to pluck up courage; ser todo oídos = to be all ears;
      costar un ojo de la cara = to be very expensive; perder la cabeza = to lose one’s mind; dar la cara = to take responsibility; tener mucha cara = to have a lot of nerve; levantarse con el pie izquierdo = to get up on the wrong side of the bed; estirar la pata = to kick the bucket; no tener ni pies ni cabeza = to make no sense; romperse la cabeza = to rack one’s brains` },
    { title: 'Mexican slang', about: 'Follow a chat among friends in Mexico.', tags: ['Mexico', 'Words'], words: `
      padre = cool; la chamba = job; el cuate = buddy; la neta = the truth; el chavo = young guy; la lana = money; fresa = snobbish; el antro = nightclub;
      crudo = hungover; ¿mande? = pardon?; híjole = oh my gosh; el camión = bus; la alberca = swimming pool; el popote = drinking straw; apapachar = to cuddle; sale = OK, deal` },
    { title: 'Slang from Spain', about: 'Understand a night out in Madrid.', tags: ['Spain', 'Words'], words: `
      molar = to be cool; el curro = work; la pasta = cash; el colega = mate; majo = nice; flipar = to be amazed; cutre = shabby; el finde = weekend;
      el móvil = cell phone; la peña = group of friends; cotilla = gossipy; pijo = posh; mogollón = loads; estar piripi = to be tipsy; liarla = to mess up; venga = come on` },
    { title: 'Argentine Spanish', about: 'Chat over mate in Buenos Aires.', tags: ['Argentina', 'Words'], words: `
      el laburo = work; la guita = money; el pibe = kid; la nafta = gasoline; el bondi = bus; copado = cool; el quilombo = mess; la heladera = fridge;
      la remera = T-shirt; la pollera = skirt; la vereda = sidewalk; la frutilla = strawberry; el boliche = nightclub; fiaca = laziness; morfar = to eat; trucho = fake` },
    { title: 'Law & official language', about: 'Decode contracts and official letters.', tags: ['Legal', 'Words'], words: `
      el demandante = plaintiff; el acusado = defendant; la sentencia = court ruling; el recurso = appeal; el contrato = contract; la cláusula = clause; el testamento = will; el heredero = heir;
      vigente = in force; derogar = to repeal; el trámite = paperwork step; la firma = signature; el arrendatario = tenant; la fianza = bail; comparecer = to appear in court; incumplir = to breach` },
    { title: 'Tricky false friends', about: 'Dodge words that look English but aren’t.', tags: ['False friends', 'Nuance'], fill: `
      Asistir | “Asistir a una boda” means… | to attend a wedding | to help at a wedding | to insist on a wedding
      Pretender | “Pretende ganar” means… | He or she aims to win | He or she pretends to win | He or she is afraid to win
      Éxito | “Éxito” means… | success | exit | excitement
      Suceso | “Un suceso” is… | an event | a success | a sweet
      Eventualmente | “Eventualmente” means… | possibly, on occasion | in the end | every evening
      Carpeta | “Una carpeta” is… | a folder | a carpet | a carpenter
      Librería | “Una librería” sells… | books | furniture | freedom
      Molestar | “¿Te molesta?” means… | Does it bother you? | Does it hurt badly? | Are you a pest?
      Largo | “Largo” means… | long | large | late
      Recordar | “Recordar” means… | to remember | to record | to order again
      Compromiso | “Tengo un compromiso” usually means… | I have an engagement | I made a compromise | I have a promise ring
      Bizarro | In traditional Spanish, “bizarro” means… | brave | strange | ugly
      Ropa | “Ropa” means… | clothes | rope | soap` },
    { title: 'Reading the room', about: 'Pick the tone that fits the moment.', tags: ['Register', 'Tone'], fill: `
      Funeral | What do you say at a funeral? | Mi más sentido pésame. | ¡Que lo pases bien! | ¡Enhorabuena!
      Boda | What do you say to newlyweds? | ¡Enhorabuena! | Lo siento mucho. | ¡Que te mejores!
      Enfermo | A colleague is ill. You write… | ¡Que te mejores! | ¡Felicidades! | ¡Buen provecho!
      Juez | How do you address a judge? | Su Señoría | Colega | Jefe, oye
      Rechazar | Which “no” is the most tactful? | Me encantaría, pero me es imposible. | No, qué va. | Paso.
      Corregir | Which correction is gentlest? | Quizá convendría revisarlo. | Está fatal. | Hazlo otra vez.
      Coloquial | Which one is slang? | Me mola un montón. | Me agrada mucho. | Me complace.
      Culto | Which is the most formal word for “to die”? | fallecer | palmarla | estirar la pata
      Ironía | “¡Menuda suerte la mía!” after missing a train is… | ironic | sincere | a question
      Eufemismo | “Pasó a mejor vida” is a gentle way to say someone… | died | got rich | moved house
      Usted | Switching from “tú” to “usted” in an argument can sound… | cold and distant | affectionate | childish
      Despedida formal | Which closes a formal letter? | Le saluda atentamente, | Un besote, | Nos vemos,` },
    { title: 'The perfect word', about: 'Complete phrases the way writers do.', tags: ['Collocations', 'Style'], fill: `
      Lluvia | una lluvia ___ | torrencial | rotunda | acérrima
      Enemigo | un enemigo ___ | acérrimo | torrencial | garrafal
      Error | un error ___ | garrafal | acérrimo | empedernido
      Fumador | un fumador ___ | empedernido | garrafal | torrencial
      Negativa | una negativa ___ | rotunda | empedernida | torrencial
      Silencio | un silencio ___ | sepulcral | acérrimo | garrafal
      Memoria | Si la memoria no me ___… | falla | cae | rompe
      Riendas | ___ las riendas del negocio | tomar | comer | hacer
      Duda | sin ___ de duda | sombra | luz | gota
      Hincapié | ___ hincapié en algo | hacer | dar | poner
      Pie | El discurso dio ___ a críticas. | pie | mano | ojo
      Cabo | al ___ de un año | cabo | rabo | cubo
      Vilo | Nos tuvo en ___ toda la noche. | vilo | hilo | filo` },
    { title: 'Sound-alikes', about: 'Spell words that trip up native speakers.', tags: ['Spelling', 'Homophones'], fill: `
      Haber / a ver | ___, ¿qué pasa aquí? | A ver | Haber | Haver
      Haber / a ver | Tiene que ___ una solución. | haber | a ver | haver
      Hay / ahí / ay | El libro está ___. | ahí | hay | ay
      Valla / vaya | ¡___ sorpresa! | Vaya | Valla | Baya
      Echo / hecho | Te ___ de menos. | echo | hecho | hecko
      Halla / haya | Espero que ___ sitio. | haya | halla | aya
      Hierba / hierva | Espera a que el agua ___. | hierva | hierba | yerba
      Tuvo / tubo | Ayer ___ un accidente. | tuvo | tubo | tuvó
      Vaso / bazo | Se rompió el ___ de agua. | vaso | bazo | baso
      Porqué | No entiendo el ___ de su enfado. | porqué | porque | por que
      Sino / si no | ___ vienes, me voy. | Si no | Sino | Sinó
      Conque / con que | “Conque eras tú” means… | So it was you | With whom you were | Whenever it was you
      Grabar / gravar | “Gravar” an activity is to… | tax it | record it | forbid it` },
    { title: 'Figures of speech', about: 'Spot metaphors, irony and exaggeration.', tags: ['Rhetoric', 'Style'], fill: `
      “Te lo he dicho mil veces” | This is… | a hyperbole | a simile | an oxymoron
      “Blanco como la nieve” | This is… | a simile | a paradox | a euphemism
      “Un silencio ensordecedor” | This is… | an oxymoron | a simile | an alliteration
      “El viento susurraba” | This is… | personification | irony | a hyperbole
      “El ruido con que rueda la ronca tempestad” | This line relies on… | alliteration | euphemism | irony
      “Vivo sin vivir en mí” | This is… | a paradox | a simile | an onomatopoeia
      “El tictac del reloj” | “Tictac” is… | an onomatopoeia | a metaphor | an oxymoron
      “La tercera edad” | For old age, this is… | a euphemism | an insult | a hyperbole
      “Subir arriba” | This is… | a pleonasm | a paradox | a metaphor
      “Tus dientes son perlas” | This is… | a metaphor | a simile | an alliteration
      Verso | “Un soneto” has… | 14 lines | 4 lines | 20 lines
      Moraleja | “La moraleja” of a fable is its… | moral | hero | title` },
    { title: 'Books & history', about: 'Recognize names every Spanish reader knows.', tags: ['Culture', 'Literature'], fill: `
      García Márquez | Which country was he from? | Colombia | Mexico | Spain
      Pablo Neruda | He was a poet from… | Chile | Argentina | Cuba
      Borges | He is famous for his… | short stories | songs | paintings
      Lorca | Who wrote “Bodas de sangre”? | Federico García Lorca | Miguel de Cervantes | Octavio Paz
      Sor Juana | Sor Juana Inés de la Cruz was a poet and… | nun | queen | sailor
      Sancho Panza | He is the squire of… | Don Quijote | El Cid | Don Juan
      Isabel Allende | Who wrote “La casa de los espíritus”? | Isabel Allende | Gabriela Mistral | Laura Esquivel
      Gabriela Mistral | In 1945 she won… | the Nobel Prize in Literature | an Olympic medal | an Oscar
      Al-Ándalus | Words like “almohada” and “azúcar” came into Spanish from… | Arabic | Nahuatl | Greek
      Chocolate | “Chocolate”, “tomate” and “aguacate” came from… | Nahuatl | Quechua | Basque
      Papa | “Papa” (potato) and “cóndor” came from… | Quechua | Latin | Arabic
      RAE | What does the Real Academia Española publish? | a dictionary | a newspaper | train timetables` },
    { title: 'Grammar for perfectionists', about: 'Settle the points natives argue about.', tags: ['Grammar', 'Usage'], fill: `
      Haber | ___ muchos problemas ayer. (standard Spanish) | Hubo | Hubieron | Habieron
      Dequeísmo | Pienso ___ es tarde. | que | de que | en que
      De que | Estoy segura ___ vendrá. (standard Spanish) | de que | que de | en que
      Agua | ___ agua está fría. | El | La | Lo
      Agua | El agua está muy ___. | limpia | limpio | limpios
      Leísmo | “A Ana ___ vi ayer.” (standard Spanish) | la | le | lo
      Gente | La gente ___ contenta. | está | están | son
      Imprimir | Which participle works too? “He imprimido” or “he ___” | impreso | imprimado | imprento
      Delante de | Which is standard? | delante de mí | delante mío | delante de yo
      Y / e | padre ___ hijo | e | y | i
      O / u | siete ___ ocho | u | o | ú
      Mitad | “Media naranja” but “estoy ___ dormida” | medio | media | medios
      Cualquiera | ___ día de estos | Cualquier | Cualquiera | Cualesquier` },
    { title: 'C2 checkpoint', about: 'Mix everything from this level.', tags: ['Review', 'Mixed'], fill: `
      Refrán | Aunque la mona se vista de seda… | mona se queda | reina parece | nadie la ve
      Hacerse el sueco | Someone who does this… | pretends not to understand | moves to Sweden | speaks perfectly
      Quilombo | In Argentina, “¡Qué quilombo!” means… | What a mess! | What a view! | What a bargain!
      Molar | In Spain, “Mola” means… | It’s cool | It hurts | It’s broken
      Chamba | In Mexico, you go to “la chamba” to… | work | dance | eat
      Fehaciente | “Pruebas fehacientes” are… | undeniable | missing | invented
      Alba | “El alba” comes just before… | sunrise | midnight | lunch
      A ver | ___ si vienes pronto. | A ver | Haber | Aver
      Hubo | Ayer ___ dos accidentes. | hubo | hubieron | habían
      Registro | Which is the most formal? | Tenga la bondad de esperar. | Espérate ahí. | Aguanta un pelín.
      Oxímoron | Which one is an oxymoron? | hielo abrasador | frío como el hielo | mucho hielo
      Nada | “¡De eso nada!” means… | No way! | That’s nothing! | Go for a swim!
      Pésame | You give “el pésame” when someone… | has lost a loved one | gets married | has a baby
      Poco a poco | “Poco a poco se va lejos” is about… | patience | speed | luck` }
  ]
];

// Put each level together: its first 4 lessons (lessons.js), then the 16 above.
const FIRST_PER_LEVEL = FIRST_LESSONS.length / LEVELS.length;
function unpackLesson(item) {
  if (item.words) return { ...item, words: item.words.split(/[;\n]/).filter(part => part.includes('=')).map(part => part.split('=').map(text => text.trim())) };
  return { ...item, quiz: item.fill.trim().split('\n').map(line => {
    const [big, question, ...answers] = line.split('|').map(text => text.trim());
    const hint = question.match(/^(.*___.*?)\s*(\([^()]*\))$/);
    return [big, !question.includes('___') ? question : hint ? `Complete: “${hint[1]}” ${hint[2]}` : `Complete: “${question}”`, ...answers];
  }) };
}
const LESSONS = LEVELS.flatMap((_, i) => [...FIRST_LESSONS.slice(i * FIRST_PER_LEVEL, (i + 1) * FIRST_PER_LEVEL), ...MORE_LESSONS[i].map(unpackLesson)]);
const LESSONS_PER_LEVEL = LESSONS.length / LEVELS.length;
