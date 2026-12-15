<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        /* TODO: Inicialización de los atributos de la clase */
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");

            if (!$conexion->multi_query($script)) {
                throw new Exception("Error al crear la base de datos: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            if ($conexion->errno) {
                throw new Exception("Error al ejecutar el script SQL: " . $conexion->error);
            }

            return "Base de datos lavuelta2026 creada correctamente.";

        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $script = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");

            if (!$conexion->query($script)) {
                throw new Exception(
                    "Error al borrar la base de datos: " . $conexion->error
                );
            }

            return "Base de datos lavuelta2026 borrada correctamente.";

        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {   
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $script = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");

            if (!$conexion->multi_query($script)) {
                throw new Exception(
                    "Error al reinicializar la base de datos: " . $conexion->error
                );
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            if ($conexion->errno) {
                throw new Exception(
                    "Error al ejecutar el script SQL: " . $conexion->error
                );
            }

            return "Base de datos lavuelta2026 reinicializada correctamente.";

        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $archivo = null;
        $stmt = null;

        try {
            $conexion = $this->conectarBaseDatos();

            $sql = $this->leerScriptSQL("insertarEtapa.sql");

            $stmt = $conexion->prepare($sql);

            $archivo = fopen(__DIR__ . "/etapas.csv", "r");

            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo etapas.csv.");
            }

            fgetcsv($archivo, 0, ";");

            $contador = 0;

            while (($datos = fgetcsv($archivo, 0, ";")) !== false) {

                if (count($datos) < 5) {
                    continue;
                }

                $etapa = (int) $datos[0];
                $fecha = $datos[1];
                $salida = $datos[2];
                $llegada = $datos[3];
                $kilometros = (float) str_replace(
                    " km",
                    "",
                    $datos[4]
                );

                $stmt->bind_param(
                    "isssd",
                    $etapa,
                    $fecha,
                    $salida,
                    $llegada,
                    $kilometros
                );

                $stmt->execute();
                $contador++;
            }

            return "Se han cargado correctamente $contador etapas.";

        } catch (Exception $e) {

            return "Error al cargar las etapas: " . $e->getMessage();

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($archivo !== null && $archivo !== false) {
                fclose($archivo);
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;
        $transaccionIniciada = false;

        try {
            $conexion = $this->conectarBaseDatos();

            $ruta = __DIR__ . "/../js/lavuelta.json";
            $contenido = file_get_contents($ruta);

            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo lavuelta.json.");
            }

            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);

            if (!isset($datos['equipos']) || !is_array($datos['equipos'])) {
                throw new Exception("El archivo JSON no tiene el formato esperado.");
            }

            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            $stmtEquipo = $conexion->prepare($sqlEquipo);
            $stmtCorredor = $conexion->prepare($sqlCorredor);

            $conexion->begin_transaction();
            $transaccionIniciada = true;

            $idEquipo = 0;
            $contadorEquipos = 0;
            $contadorCorredores = 0;

            foreach ($datos['equipos'] as $equipo) {
                $idEquipo++;

                $codigoUCI = $equipo['codigo_uci'];
                $nombreEquipo = $equipo['nombre'];

                $stmtEquipo->bind_param(
                    "iss",
                    $idEquipo,
                    $codigoUCI,
                    $nombreEquipo
                );

                $stmtEquipo->execute();
                $contadorEquipos++;

                foreach ($equipo['corredores'] as $corredor) {
                    $dorsal = (int) $corredor['dorsal'];
                    $nombre = $corredor['nombre'] . " " . $corredor['apellidos'];
                    $nacionalidad = $corredor['nacionalidad_codigo'];

                    $stmtCorredor->bind_param(
                        "issi",
                        $dorsal,
                        $nombre,
                        $nacionalidad,
                        $idEquipo
                    );

                    $stmtCorredor->execute();
                    $contadorCorredores++;
                }
            }

            $conexion->commit();
            $transaccionIniciada = false;

            return "Se han cargado correctamente $contadorEquipos equipos y $contadorCorredores corredores.";

        } catch (Exception $e) {

            if ($transaccionIniciada && $conexion !== null) {
                $conexion->rollback();
            }

            return "Error al cargar los datos JSON: " . $e->getMessage();

        } finally {

            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }

            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $stmt = null;
        $transaccionIniciada = false;

        try {
            $conexion = $this->conectarBaseDatos();

            $ruta = __DIR__ . "/abandonos.xml";
            $contenido = file_get_contents($ruta);

            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo abandonos.xml.");
            }

            $xml = simplexml_load_string($contenido);

            if ($xml === false) {
                throw new Exception("No se pudo interpretar el archivo XML.");
            }

            $sql = $this->leerScriptSQL("insertarAbandono.sql");
            $stmt = $conexion->prepare($sql);

            $conexion->begin_transaction();
            $transaccionIniciada = true;

            $contador = 0;

            foreach ($xml->etapa as $etapa) {
                $numeroEtapa = (int) $etapa['numero'];

                // Recorrer los abandonos de cada etapa
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = (string) $abandono;

                    $stmt->bind_param(
                        "iis",
                        $dorsal,
                        $numeroEtapa,
                        $motivo
                    );

                    $stmt->execute();
                    $contador++;
                }
            }

            $conexion->commit();
            $transaccionIniciada = false;

            return "Se han cargado correctamente $contador abandonos.";

        } catch (Exception $e) {

            if ($transaccionIniciada && $conexion !== null) {
                $conexion->rollback();
            }

            return "Error al cargar los abandonos: " . $e->getMessage();

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */    
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {

            $archivo = null;
            $corredores = [];

            try {
                $archivo = fopen(__DIR__ . "/etapa21.csv", "r");

                if ($archivo === false) {
                    throw new Exception("No se pudo abrir etapa21.csv.");
                }

                fgetcsv($archivo, 0, ";");

                while (($datos = fgetcsv($archivo, 0, ";")) !== false) {

                    if (count($datos) < 8) {
                        continue;
                    }

                    $corredores[] = new Corredor(
                        $datos[0],
                        $datos[1],
                        $datos[2],
                        $datos[3],
                        $datos[4],
                        $datos[5],
                        $datos[6],
                        $datos[7]
                    );
                }

                return $corredores;

            } catch (Exception $e) {
                throw new Exception(
                    "Error al leer la clasificación de la etapa 21: " . $e->getMessage()
                );

            } finally {
                if ($archivo !== null && $archivo !== false) {
                    fclose($archivo);
                }
            }

        } else {

            $url = $this->urlBaseEtapa . $numEtapa;

            $scraper = new ScraperVuelta($url);

            return $scraper->procesar();
        }
    }
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $stmt = null;
        $transaccionIniciada = false;

        try {
            set_time_limit(0);

            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("El número de etapa no es válido.");
            }

            $conexion = $this->conectarBaseDatos();

            $conexion->begin_transaction();
            $transaccionIniciada = true;

            $conexion->query("DELETE FROM clasificacion_etapa");

            $sql = $this->leerScriptSQL("insertarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);

            $contador = 0;

            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {

                $corredores = $this->descargarDatosEtapa($numEtapa);

                foreach ($corredores as $corredor) {

                    $dorsal = (int) $corredor->dorsal;

                    if ($dorsal <= 0) {
                        continue;
                    }

                    $posicion = (int) $corredor->puesto;
                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    $stmt->bind_param(
                        "iiiiii",
                        $numEtapa,
                        $dorsal,
                        $posicion,
                        $tiempo,
                        $bonificacion,
                        $penalizacion
                    );

                    $stmt->execute();
                    $contador++;
                }
            }

            $conexion->commit();
            $transaccionIniciada = false;

            return "Se han cargado correctamente $contador clasificaciones hasta la etapa $etapa.";

        } catch (Exception $e) {

            if ($transaccionIniciada && $conexion !== null) {
                $conexion->rollback();
            }

            return "Error al obtener las clasificaciones: " . $e->getMessage();

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        $stmt = null;

        try {
            $conexion = $this->conectarBaseDatos();

            $sql = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $fila = $resultado->fetch_assoc();

            $etapaActual = (int) ($fila["ultima"] ?? 0);

            $stmt->close();
            $stmt = null;

            if ($etapaActual === 0) {
                throw new Exception("No hay clasificaciones cargadas en la base de datos.");
            }

            return [
                "etapaActual" => $etapaActual,
                "infoEtapa" => $this->obtenerInfoEtapa($conexion, $etapaActual),
                "etapa" => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                "general" => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                "equipos" => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];

        } catch (Exception $e) {
            throw new Exception(
                "Error al obtener los datos de las clasificaciones: " . $e->getMessage()
            );
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $stmt = null;

        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");

            $stmt = $conexion->prepare($sql);

            $stmt->bind_param("i", $etapa);

            $stmt->execute();

            $resultado = $stmt->get_result();

            $datos = $resultado->fetch_assoc();

            if (!$datos) {
                throw new Exception("No se encontró información para la etapa $etapa.");
            }

            $fecha = date("d/m/Y", strtotime($datos["fecha"]));

            return $datos["salida"] . " > " .
                   $datos["llegada"] . " - " . $fecha;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $stmt = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");

            $stmt = $conexion->prepare($sql);

            $stmt->bind_param("i", $etapa);

            $stmt->execute();

            $resultado = $stmt->get_result();

            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    "posicion" => $fila["posicion"],
                    "dorsal" => $fila["dorsal"],
                    "ciclista" => $fila["ciclista"],
                    "nacionalidad" => $fila["nacionalidad"],
                    "equipo" => $fila["equipo"],
                    "tiempo" => $fila["tiempo"]
                ];
            }

            return $clasificacion;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        $clasificacion = [];
        $posicion = 1;

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("ii", $hastaEtapa, $hastaEtapa);
            $stmt->execute();

            $resultado = $stmt->get_result();

            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    "posicion" => $posicion++,
                    "dorsal" => $fila["dorsal"],
                    "ciclista" => $fila["ciclista"],
                    "nacionalidad" => $fila["nacionalidad"],
                    "equipo" => $fila["equipo"],
                    "tiempo" => $fila["tiempo_total"]
                ];
            }

            return $clasificacion;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("i", $hastaEtapa);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $tiemposPorEquipo = [];

            while ($fila = $resultado->fetch_assoc()) {
                $idEquipo = $fila["id_equipo"];
                $etapa = (int) $fila["etapa"];

                if (!isset($tiemposPorEquipo[$idEquipo])) {
                    $tiemposPorEquipo[$idEquipo] = [
                        "codigo_uci" => $fila["codigo_uci"],
                        "equipo" => $fila["equipo"],
                        "tiempo_total" => 0,
                        "etapa_actual" => null,
                        "corredores_etapa" => 0
                    ];
                }

                if ($tiemposPorEquipo[$idEquipo]["etapa_actual"] !== $etapa) {
                    $tiemposPorEquipo[$idEquipo]["etapa_actual"] = $etapa;
                    $tiemposPorEquipo[$idEquipo]["corredores_etapa"] = 0;
                }

                if ($tiemposPorEquipo[$idEquipo]["corredores_etapa"] < 3) {
                    $tiemposPorEquipo[$idEquipo]["tiempo_total"] += (int) $fila["tiempo_segundos"];
                    $tiemposPorEquipo[$idEquipo]["corredores_etapa"]++;
                }
            }

            foreach ($tiemposPorEquipo as $equipo) {
                $clasificacion[] = [
                    "codigo_uci" => $equipo["codigo_uci"],
                    "equipo" => $equipo["equipo"],
                    "tiempo_total" => $equipo["tiempo_total"]
                ];
            }

            usort($clasificacion, function ($a, $b) {
                return $a["tiempo_total"] <=> $b["tiempo_total"];
            });

            foreach ($clasificacion as $indice => &$equipo) {
                $equipo["posicion"] = $indice + 1;
                $equipo["tiempo"] = gmdate("H:i:s", $equipo["tiempo_total"]);
                unset($equipo["tiempo_total"]);
            }
            unset($equipo);

            return $clasificacion;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
