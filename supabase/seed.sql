-- Libros de la Biblia (metadatos)
insert into public.bible_books (id, name, abbreviation, testament, chapters) values
  (1,'Génesis','Gn','OT',50),(2,'Éxodo','Ex','OT',40),(3,'Levítico','Lv','OT',27),
  (4,'Números','Nm','OT',36),(5,'Deuteronomio','Dt','OT',34),(6,'Josué','Jos','OT',24),
  (40,'Mateo','Mt','NT',28),(41,'Marcos','Mr','NT',16),(42,'Lucas','Lc','NT',24),
  (43,'Juan','Jn','NT',21),(44,'Hechos','Hch','NT',28),(45,'Romanos','Ro','NT',16)
on conflict (id) do nothing;
