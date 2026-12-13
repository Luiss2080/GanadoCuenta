import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "animal",
  resumen: {"etiqueta":"Último peso (kg)","dinero":false,"sql":"SELECT COALESCE((SELECT peso_kg FROM pesajes WHERE animal_id = ? ORDER BY fecha DESC, id DESC LIMIT 1),0) AS v"},
  campos: [{"etiqueta":"Arete","tipo":"texto"},{"etiqueta":"Sexo (M o H)","tipo":"texto"},{"etiqueta":"Raza","tipo":"texto?"}],
  insertar: [{"sql":"INSERT INTO animales (arete, sexo, raza) VALUES (?, ?, ?)","args":[0,1,2]}],
  listar: "SELECT id, 'Arete ' || arete AS titulo, sexo || ' · ' || COALESCE(raza, especie) AS detalle FROM animales ORDER BY arete",
  secciones: [{"titulo":"Pesajes","campos":[{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"},{"etiqueta":"Peso (kg)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO pesajes (animal_id, fecha, peso_kg) VALUES (?, ?, ?)","args":["id",0,1]},"listar":"SELECT id, fecha AS titulo, peso_kg || ' kg' AS detalle FROM pesajes WHERE animal_id = ? ORDER BY fecha DESC"},{"titulo":"Sanidad","campos":[{"etiqueta":"Tipo (vacuna, desparasitación)","tipo":"texto"},{"etiqueta":"Producto","tipo":"texto?"},{"etiqueta":"Próxima fecha (AAAA-MM-DD)","tipo":"fecha?"}],"insertar":{"sql":"INSERT INTO sanidad (animal_id, tipo, producto, fecha, proxima) VALUES (?, ?, ?, ?, ?)","args":["id",0,1,"hoy",2]},"listar":"SELECT id, tipo AS titulo, fecha || COALESCE(' · ' || producto,'') || COALESCE(' · próxima ' || proxima,'') AS detalle FROM sanidad WHERE animal_id = ? ORDER BY id DESC"}],
};
