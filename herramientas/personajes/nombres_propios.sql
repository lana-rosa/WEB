-- 21-dic-2026 (chat 4, sí de Jennifer): nombres propios para las 31 piezas «inspirado en» y personaje en dato aparte.
alter table public.web_productos_personaje add column if not exists personaje text;

with m(viejo, nuevo, personaje) as (values
  ('Amigurumi inspirado en Zoro (One Piece)','Espadachín de cabello verde','Zoro'),
  ('Amigurumi inspirado en Sanji (One Piece)','Cocinero pirata elegante','Sanji'),
  ('Amigurumi inspirado en Usopp (One Piece)','Tirador pirata de nariz larga','Usopp'),
  ('Amigurumi inspirado en Nami (One Piece)','Navegante pirata pelirroja','Nami'),
  ('Amigurumi inspirado en Ace (One Piece)','Pirata del sombrero naranja','Ace'),
  ('Amigurumi inspirado en Harry Potter','Mago de gafas redondas','Harry Potter'),
  ('Amigurumi inspirado en Ron (Harry Potter)','Mago pelirrojo de uniforme','Ron Weasley'),
  ('Amigurumi inspirado en Hermione (Harry Potter)','Bruja estudiosa de cabello castaño','Hermione Granger'),
  ('Amigurumi inspirado en Goku (Dragon Ball Z)','Guerrero de traje naranja','Goku'),
  ('Amigurumi inspirado en Vegueta (Dragon Ball Z)','Guerrero orgulloso de traje azul','Vegeta'),
  ('Amigurumi inspirado en Coraline','Niña de cabello azul y botas amarillas','Coraline'),
  ('Amigurumi inspirado en Rapunzel (Disney)','Princesa de cabellera dorada','Rapunzel'),
  ('Amigurumi inspirado en Michael Jackson','Cantante del sombrero negro','Michael Jackson'),
  ('Amigurumi inspirado en Winnie the Pooh con corazón (Disney)','Osito amarillo con corazón','Winnie the Pooh'),
  ('Amigurumi inspirado en Bulbasaur (Pokémon)','Criatura verde del bulbo','Bulbasaur'),
  ('Amigurumi inspirado en Lionel Messi con la Copa Mundial','Futbolista campeón con la copa','Lionel Messi'),
  ('Amigurumi inspirado en Dipper Pines (Gravity Falls)','Niño explorador de gorra','Dipper Pines'),
  ('Amigurumi inspirado en Pato Donald (Disney)','Pato marinero','Pato Donald'),
  ('Amigurumi inspirado en Minnie Mouse (Disney)','Ratoncita de moño rojo','Minnie Mouse'),
  ('Amigurumi inspirado en Mickey Mouse (Disney)','Ratoncito de pantalón rojo','Mickey Mouse'),
  ('Amigurumi inspirado en Hello Kitty','Gatita blanca de moño','Hello Kitty'),
  ('Amigurumi inspirado en Barbie','Muñeca fashionista de vestido rosado','Barbie'),
  ('Amigurumi inspirado en Rosita Fresita','Muñeca de fresa','Rosita Fresita'),
  ('Llavero inspirado en Luffy (One Piece)','Llavero pirata del sombrero de paja','Luffy'),
  ('Llavero inspirado en Frailejón Ernesto Pérez','Llavero frailejón','Frailejón Ernesto Pérez'),
  ('Peluche inspirado en Spiderman','Peluche superhéroe arácnido','Spider-Man'),
  ('Peluche inspirado en Snoopy','Peluche perrito blanco de historieta','Snoopy'),
  ('Amigurumi inspirado en Pato el cerdito (Gravity Falls)','Cerdito consentido','Pato el cerdito'),
  ('Peluche inspirado en Sin Rostro','Peluche espíritu enmascarado','Sin Rostro'),
  ('Amigurumi inspirado en Lambie (Doctora Juguetes)','Ovejita de peluche con moño','Lambie'),
  ('Llavero inspirado en Labubu','Llavero monstruito azul','Labubu')
)
update public.web_productos_personaje w set personaje = m.personaje
from m join public.inventario_items i on i.nombre = m.viejo
where w.item_id = i.id;

with m(viejo, nuevo, personaje) as (values
  ('Amigurumi inspirado en Zoro (One Piece)','Espadachín de cabello verde','Zoro'),
  ('Amigurumi inspirado en Sanji (One Piece)','Cocinero pirata elegante','Sanji'),
  ('Amigurumi inspirado en Usopp (One Piece)','Tirador pirata de nariz larga','Usopp'),
  ('Amigurumi inspirado en Nami (One Piece)','Navegante pirata pelirroja','Nami'),
  ('Amigurumi inspirado en Ace (One Piece)','Pirata del sombrero naranja','Ace'),
  ('Amigurumi inspirado en Harry Potter','Mago de gafas redondas','Harry Potter'),
  ('Amigurumi inspirado en Ron (Harry Potter)','Mago pelirrojo de uniforme','Ron Weasley'),
  ('Amigurumi inspirado en Hermione (Harry Potter)','Bruja estudiosa de cabello castaño','Hermione Granger'),
  ('Amigurumi inspirado en Goku (Dragon Ball Z)','Guerrero de traje naranja','Goku'),
  ('Amigurumi inspirado en Vegueta (Dragon Ball Z)','Guerrero orgulloso de traje azul','Vegeta'),
  ('Amigurumi inspirado en Coraline','Niña de cabello azul y botas amarillas','Coraline'),
  ('Amigurumi inspirado en Rapunzel (Disney)','Princesa de cabellera dorada','Rapunzel'),
  ('Amigurumi inspirado en Michael Jackson','Cantante del sombrero negro','Michael Jackson'),
  ('Amigurumi inspirado en Winnie the Pooh con corazón (Disney)','Osito amarillo con corazón','Winnie the Pooh'),
  ('Amigurumi inspirado en Bulbasaur (Pokémon)','Criatura verde del bulbo','Bulbasaur'),
  ('Amigurumi inspirado en Lionel Messi con la Copa Mundial','Futbolista campeón con la copa','Lionel Messi'),
  ('Amigurumi inspirado en Dipper Pines (Gravity Falls)','Niño explorador de gorra','Dipper Pines'),
  ('Amigurumi inspirado en Pato Donald (Disney)','Pato marinero','Pato Donald'),
  ('Amigurumi inspirado en Minnie Mouse (Disney)','Ratoncita de moño rojo','Minnie Mouse'),
  ('Amigurumi inspirado en Mickey Mouse (Disney)','Ratoncito de pantalón rojo','Mickey Mouse'),
  ('Amigurumi inspirado en Hello Kitty','Gatita blanca de moño','Hello Kitty'),
  ('Amigurumi inspirado en Barbie','Muñeca fashionista de vestido rosado','Barbie'),
  ('Amigurumi inspirado en Rosita Fresita','Muñeca de fresa','Rosita Fresita'),
  ('Llavero inspirado en Luffy (One Piece)','Llavero pirata del sombrero de paja','Luffy'),
  ('Llavero inspirado en Frailejón Ernesto Pérez','Llavero frailejón','Frailejón Ernesto Pérez'),
  ('Peluche inspirado en Spiderman','Peluche superhéroe arácnido','Spider-Man'),
  ('Peluche inspirado en Snoopy','Peluche perrito blanco de historieta','Snoopy'),
  ('Amigurumi inspirado en Pato el cerdito (Gravity Falls)','Cerdito consentido','Pato el cerdito'),
  ('Peluche inspirado en Sin Rostro','Peluche espíritu enmascarado','Sin Rostro'),
  ('Amigurumi inspirado en Lambie (Doctora Juguetes)','Ovejita de peluche con moño','Lambie'),
  ('Llavero inspirado en Labubu','Llavero monstruito azul','Labubu')
)
update public.inventario_items i set nombre = m.nuevo
from m where i.nombre = m.viejo and i.id in (select item_id from public.web_productos_personaje);

drop function if exists public.obtener_productos_personaje();
create function public.obtener_productos_personaje()
 returns table(id uuid, personaje text)
 language sql stable security definer
 set search_path to 'public'
as $$ select item_id, personaje from web_productos_personaje; $$;
revoke execute on function public.obtener_productos_personaje() from public;
grant execute on function public.obtener_productos_personaje() to anon, authenticated;
