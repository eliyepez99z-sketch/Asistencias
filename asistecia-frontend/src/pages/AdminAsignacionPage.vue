<!-- src/pages/AdminDashboardPage.vue -->
<template>
  <q-layout view="lHh Lpr lFf" class="bg-grey-1">

    <!-- Barra Superior Institucional del Administrador -->
    <q-header elevated class="bg-white text-dark q-px-md" style="border-bottom: 2px solid #1b2a47;">
      <q-toolbar class="q-py-sm">
        <q-toolbar-title class="row items-center q-gutter-md">
          <q-avatar rounded color="vinotinto" text-color="white" icon="admin_panel_settings" size="md" class="shadow-1" />
          <div>
            <div class="text-weight-bold text-subtitle1 text-navy-dark">Portal de Gestión Global - Administrador</div>
            <div class="text-caption text-grey-6">Control de Materias, Aulas, Horarios, Estudiantes y Reportes</div>
          </div>
        </q-toolbar-title>

        <div class="row items-center q-gutter-md">
          <q-btn flat rounded color="vinotinto" icon="logout" label="Salir" @click="logout" class="bg-red-1 q-px-md text-weight-medium" />
        </div>
      </q-toolbar>

      <!-- Pestañas de Navegación del Panel de Admin -->
      <q-tabs
        v-model="tabActiva"
        dense
        class="bg-white text-grey-8 text-weight-bold"
        active-color="vinotinto"
        indicator-color="vinotinto"
        align="left"
        narrow-indicator
      >
        <q-tab name="materias" icon="menu_book" label="Materias y Profesores" />
        <q-tab name="aulasSecciones" icon="meeting_room" label="Aulas y Secciones" />
        <q-tab name="horarios" icon="calendar_month" label="Horarios Académicos" />
        <q-tab name="estudiantes" icon="groups" label="Estudiantes Inscritos" />
        <q-tab name="reportes" icon="assessment" label="Reportes y Alertas" />
        <q-tab v-if="esSuperAdmin" name="cortes" icon="date_range" label="Cortes Académicos" />
        <q-tab v-if="esSuperAdmin" name="staff" icon="manage_accounts" label="Staff (Admin/Profesor)" />
      </q-tabs>
    </q-header>

    <!-- Contenido Principal -->
    <q-page-container>
      <q-page class="q-pa-lg q-pa-md-xl maxWidthContainer">

        <q-tab-panels v-model="tabActiva" animated class="bg-transparent">

          <!-- TAB 1: MATERIAS Y ASIGNACIÓN DE PROFESORES -->
          <q-tab-panel name="materias" class="q-px-none">
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h6 text-weight-bold text-navy-dark">Asignaturas y Docentes Titulares</div>
                <div class="text-caption text-grey-6">Registra materias y asígnalas al profesor correspondiente mediante el selector.</div>
              </div>
              <q-btn unelevated rounded color="vinotinto" icon="add_circle" label="Registrar y Asignar Materia" @click="abrirModalMateria" class="text-weight-bold shadow-1" />
            </div>

            <q-card flat class="bg-white rounded-xl shadow-2 border-subtle overflow-hidden">
              <q-table :rows="materiasGlobales" :columns="columnsMaterias" row-key="id" flat>
                <template v-slot:body="props">
                  <q-tr :props="props">
                    <q-td key="nombre" :props="props" class="text-weight-bold text-navy-dark">{{ props.row.nombre }}</q-td>
                    <q-td key="grupo" :props="props">
                      <q-badge color="blue-1" text-color="navy-dark" class="text-weight-bold">{{ props.row.grupo || 'Único' }}</q-badge>
                    </q-td>
                    <q-td key="profesor" :props="props">
                      <div class="row items-center q-gutter-x-sm">
                        <q-avatar size="xs" color="navy-dark" text-color="white" icon="person" />
                        <span>{{ props.row.profesor ? props.row.profesor.nombre : 'Sin asignar' }}</span>
                      </div>
                    </q-td>
                    <q-td key="acciones" :props="props" class="text-center">
                      <q-btn flat dense color="negative" icon="delete" label="Eliminar" @click="eliminarMateria(props.row.id)" class="text-caption" />
                    </q-td>
                  </q-tr>
                </template>
              </q-table>
            </q-card>
          </q-tab-panel>

          <!-- TAB 2: AULAS Y SECCIONES -->
          <q-tab-panel name="aulasSecciones" class="q-px-none">
            <q-card flat class="bg-white rounded-xl shadow-2 border-subtle q-mb-lg">
              <q-tabs v-model="tabSubAulas" dense class="text-grey-7" active-color="vinotinto" indicator-color="vinotinto" align="left" narrow-indicator>
                <q-tab name="aulas" icon="meeting_room" label="Aulas Disponibles" class="text-weight-bold" />
                <q-tab name="secciones" icon="class" label="Secciones Académicas" class="text-weight-bold" />
              </q-tabs>
            </q-card>

            <!-- Sub-vista Aulas -->
            <div v-if="tabSubAulas === 'aulas'">
              <div class="row items-center justify-between q-mb-md">
                <div>
                  <div class="text-h6 text-weight-bold text-navy-dark">Control de Aulas y Aforo</div>
                  <div class="text-caption text-grey-6">Administra espacios físicos y ubicaciones.</div>
                </div>
                <q-btn unelevated rounded color="vinotinto" icon="add" label="Registrar Nueva Aula" @click="dialogAula = true" class="text-weight-bold shadow-1" />
              </div>

              <div class="row q-col-gutter-lg">
                <div v-for="aula in aulas" :key="aula.id" class="col-12 col-md-4">
                  <q-card flat class="bg-white rounded-xl shadow-2 border-subtle q-pa-md column justify-between" style="min-height: 180px;">
                    <div>
                      <div class="row items-center justify-between q-mb-sm">
                        <q-badge color="blue-1" text-color="navy-dark" class="text-weight-bold q-px-sm">Aula {{ aula.codigo }}</q-badge>
                        <q-icon name="apartment" color="vinotinto" size="md" />
                      </div>
                      <div class="text-h6 text-weight-bold text-navy-dark q-mt-xs">{{ aula.nombre }}</div>
                      <div class="text-caption text-grey-7 q-mt-xs">Capacidad: <strong>{{ aula.capacidad }} estudiantes</strong></div>
                    </div>
                    <div class="q-mt-md q-pt-sm border-top-subtle row items-center justify-between">
                      <span class="text-caption text-positive text-weight-bold">● Disponible</span>
                      <q-btn flat dense color="negative" icon="delete" label="Eliminar" @click="eliminarAula(aula.id)" class="text-caption" />
                    </div>
                  </q-card>
                </div>
              </div>
            </div>

            <!-- Sub-vista Secciones -->
            <div v-if="tabSubAulas === 'secciones'">
              <div class="row items-center justify-between q-mb-md">
                <div>
                  <div class="text-h6 text-weight-bold text-navy-dark">Estructura de Secciones y Asignación</div>
                  <div class="text-caption text-grey-6">Vincula materias, aulas físicas y docentes titulares.</div>
                </div>
                <q-btn unelevated rounded color="vinotinto" icon="add" label="Crear Nueva Sección" @click="dialogSeccion = true" class="text-weight-bold shadow-1" />
              </div>

              <div class="row q-col-gutter-lg">
                <div v-for="seccion in secciones" :key="seccion.id" class="col-12 col-md-4">
                  <q-card flat class="bg-white rounded-xl shadow-2 border-subtle q-pa-md column justify-between" style="min-height: 230px;">
                    <div>
                      <div class="row items-center justify-between q-mb-sm">
                        <q-badge color="orange-1" text-color="vinotinto" class="text-weight-bold q-px-sm">Sección {{ seccion.codigoSeccion }}</q-badge>
                        <q-badge color="blue-1" text-color="navy-dark" class="text-weight-bold q-px-sm">{{ seccion.aulaAsignada }}</q-badge>
                      </div>
                      <div class="text-h6 text-weight-bold text-navy-dark q-mt-xs">{{ seccion.materiaNombre }}</div>
                    </div>

                    <div class="q-mt-md">
                      <div class="row items-center q-gutter-x-sm bg-grey-1 q-pa-sm rounded-borders border-subtle">
                        <q-avatar size="sm" color="navy-dark" text-color="white" icon="person" />
                        <div>
                          <div class="text-caption text-grey-6" style="font-size: 10px; line-height: 1;">Docente Titular:</div>
                          <div class="text-caption text-weight-bold text-navy-dark">Prof. {{ seccion.profesorNombre }}</div>
                        </div>
                      </div>
                    </div>

                    <div class="q-mt-md q-pt-sm border-top-subtle row items-center justify-between">
                      <span class="text-caption text-grey-6">Período 2026-I</span>
                      <q-btn flat dense color="negative" icon="delete" label="Eliminar" @click="eliminarSeccion(seccion.id)" class="text-caption" />
                    </div>
                  </q-card>
                </div>
              </div>
            </div>
          </q-tab-panel>

          <!-- TAB 3: HORARIOS (MATRIZ SEMANAL) -->
          <q-tab-panel name="horarios" class="q-px-none">
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h6 text-weight-bold text-navy-dark">Matriz Horaria Institucional</div>
                <div class="text-caption text-grey-6">Control de cruces por docente, salón y período académico.</div>
              </div>
              <q-btn unelevated rounded color="vinotinto" icon="add" label="Asignar Horario a Docente" @click="dialogHorario = true" class="text-weight-bold shadow-1" />
            </div>

            <q-card flat class="bg-white rounded-xl shadow-2 border-subtle overflow-hidden">
              <q-table :rows="bloquesHorarios" :columns="columnsHorariosMatriz" row-key="id" flat hide-pagination :rows-per-page-options="[0]">
                <template v-slot:body="props">
                  <q-tr :props="props">
                    <q-td key="hora" :props="props" class="text-weight-bold text-navy-dark bg-grey-2">{{ props.row.hora }}</q-td>
                    <q-td v-for="dia in ['lunes', 'martes', 'miercoles', 'jueves', 'viernes']" :key="dia" :props="props">
                      <div v-if="props.row[dia]" class="bg-blue-1 text-navy-dark q-pa-sm rounded-borders border-subtle">
                        <div class="text-weight-bold" style="font-size: 11px;">{{ props.row[dia].materia }}</div>
                        <div class="text-caption text-vinotinto text-weight-bold" style="font-size: 10px;">Prof. {{ props.row[dia].profesor }}</div>
                        <div class="text-caption text-grey-8" style="font-size: 10px;">Aula: {{ props.row[dia].aula }}</div>
                      </div>
                      <span v-else class="text-grey-4 text-caption">— Libre —</span>
                    </q-td>
                  </q-tr>
                </template>
              </q-table>
            </q-card>
          </q-tab-panel>

          <!-- TAB 4: ESTUDIANTES INSCRITOS -->
          <q-tab-panel name="estudiantes" class="q-px-none">
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h6 text-weight-bold text-navy-dark">Estudiantes e Inscripciones Activas</div>
                <div class="text-caption text-grey-6">Monitoreo global de matrícula cursante.</div>
              </div>
            </div>
            <q-card flat class="bg-white rounded-xl shadow-2 border-subtle overflow-hidden">
              <q-table :rows="estudiantesLista" :columns="columnsEstudiantes" row-key="id" flat />
            </q-card>
          </q-tab-panel>

          <!-- TAB 5: REPORTES Y ALERTAS ACADÉMICAS -->
          <q-tab-panel name="reportes" class="q-px-none">
          <div id="area-reporte">
            
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h5 text-weight-bold text-navy-dark">Consolidado General de Inasistencias</div>
                <div class="text-caption text-grey-6">Porcentajes de asistencia y estado académico actual por estudiante.</div>
              </div>
              <q-btn unelevated color="vinotinto" icon="print" label="Imprimir Reporte General" class="q-px-md" @click="imprimirReporte" />
            </div>

            <q-card flat class="bg-white rounded-xl shadow-2 border-subtle overflow-hidden">
              <q-table :rows="reportesEstudiantes" :columns="columnsReportes" row-key="id" flat hide-pagination :rows-per-page-options="[0]">
                <template v-slot:body="props">
                  <q-tr :props="props">
                    <q-td key="nombre" :props="props" class="text-weight-bold text-navy-dark">
                      {{ props.row.nombre }}
                      <div class="text-caption text-grey-6">{{ props.row.email }}</div>
                    </q-td>
                    <q-td key="materia" :props="props">{{ props.row.materia }}</q-td>
                    <q-td key="totalClases" :props="props" class="text-center">{{ props.row.totalClases }}</q-td>
                    <q-td key="porcentajeAsistencia" :props="props" class="text-center">
                      <q-linear-progress :value="props.row.porcentajeAsistencia / 100" color="primary" class="q-mt-sm" track-color="grey-3" />
                      <span class="text-caption text-weight-bold" :class="props.row.porcentajeAsistencia < 75 ? 'text-negative' : 'text-positive'">
                        {{ props.row.porcentajeAsistencia }}%
                      </span>
                    </q-td>
                    <q-td key="estado" :props="props" class="text-center">
                      <q-badge :color="props.row.porcentajeAsistencia < 75 ? 'red-1' : 'green-1'" :text-color="props.row.porcentajeAsistencia < 75 ? 'red-9' : 'green-9'" class="text-weight-bold q-px-sm q-py-xs">
                        {{ props.row.porcentajeAsistencia < 75 ? 'EN RIESGO / REPROBADO' : 'REGULAR' }}
                      </q-badge>
                    </q-td>
                  </q-tr>
                </template>
              </q-table>
            </q-card>

          </div>
        </q-tab-panel>


          <!-- TAB CORTES (SUPER_ADMIN / ADMIN) -->
          <q-tab-panel name="cortes" class="q-px-none">
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h6 text-weight-bold text-navy-dark">Cortes Académicos</div>
                <div class="text-caption text-grey-6">Configura duración (2, 3 o 4 meses), fechas de inicio/fin y activa el corte vigente.</div>
              </div>
              <q-btn unelevated rounded color="vinotinto" icon="add" label="Nuevo Corte" @click="abrirDialogCorte" />
            </div>
            <q-table :rows="cortesLista" :columns="columnsCortes" row-key="id" flat bordered class="rounded-xl">
              <template #body-cell-activo="props">
                <q-td :props="props">
                  <q-badge :color="props.row.activo ? 'positive' : 'grey'" :label="props.row.activo ? 'ACTIVO' : 'Inactivo'" />
                </q-td>
              </template>
              <template #body-cell-acciones="props">
                <q-td :props="props">
                  <q-btn v-if="!props.row.activo" flat dense color="positive" icon="check_circle" label="Activar" @click="activarCorte(props.row.id)" />
                  <q-btn flat dense color="primary" icon="edit" @click="editarCorte(props.row)" />
                </q-td>
              </template>
            </q-table>
          </q-tab-panel>

          <!-- TAB STAFF (solo SUPER_ADMIN) -->
          <q-tab-panel name="staff" class="q-px-none">
            <div class="row items-center justify-between q-mb-md">
              <div>
                <div class="text-h6 text-weight-bold text-navy-dark">Gestión de Staff</div>
                <div class="text-caption text-grey-6">Solo SUPER_ADMIN puede crear y eliminar cuentas de ADMIN y PROFESOR.</div>
              </div>
              <q-btn unelevated rounded color="vinotinto" icon="person_add" label="Crear Staff" @click="dialogStaff = true" />
            </div>
            <q-table :rows="staffLista" :columns="columnsStaff" row-key="id" flat bordered class="rounded-xl">
              <template #body-cell-acciones="props">
                <q-td :props="props">
                  <q-btn flat dense color="negative" icon="delete" label="Eliminar"
                    :disable="props.row.id === user?.id"
                    @click="eliminarStaff(props.row.id)" />
                </q-td>
              </template>
            </q-table>
          </q-tab-panel>

        </q-tab-panels>

      </q-page>
    </q-page-container>

    <!-- MODAL: REGISTRAR Y ASIGNAR MATERIA -->
    <q-dialog v-model="dialogMateria" persistent>
      <q-card style="width: 480px; border-radius: 16px;" class="q-pa-md">
        <q-card-section class="row items-center justify-between q-pb-none">
          <div class="text-h6 text-navy-dark text-weight-bold">Registrar y Asignar Asignatura</div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section class="q-gutter-md q-mt-sm">
          <q-input v-model="formMateria.nombre" label="Nombre de la Materia" outlined dense class="bg-grey-1" />
          <q-input v-model="formMateria.grupo" label="Grupo / Sección (Ej. Sección 01)" outlined dense class="bg-grey-1" />
          <q-select 
            v-model="formMateria.profesorId" 
            :options="profesoresOptions" 
            option-value="id" 
            option-label="nombre" 
            emit-value 
            map-options 
            label="Seleccionar Profesor Titular" 
            outlined 
            dense 
            class="bg-grey-1" 
          />
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated label="Guardar y Asignar" color="vinotinto" @click="guardarAsignacionMateria" class="text-weight-bold q-px-md" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- MODAL: REGISTRAR AULA -->
    <q-dialog v-model="dialogAula" persistent>
      <q-card style="width: 400px; border-radius: 16px;" class="q-pa-md">
        <q-card-section class="row items-center justify-between q-pb-none">
          <div class="text-h6 text-navy-dark text-weight-bold">Registrar Nueva Aula</div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section class="q-gutter-md">
          <q-input v-model="nuevaAula.codigo" label="Código de Aula (Ej. 101)" outlined dense class="bg-grey-1" />
          <q-input v-model="nuevaAula.nombre" label="Nombre Descriptivo" outlined dense class="bg-grey-1" />
          <q-input v-model.number="nuevaAula.capacidad" type="number" label="Capacidad" outlined dense class="bg-grey-1" />
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated label="Guardar Aula" color="vinotinto" @click="crearAula" class="text-weight-bold" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- MODAL: REGISTRAR SECCIÓN -->
    <q-dialog v-model="dialogSeccion" persistent>
      <q-card style="width: 450px; border-radius: 16px;" class="q-pa-md">
        <q-card-section class="row items-center justify-between q-pb-none">
          <div class="text-h6 text-navy-dark text-weight-bold">Asignar Sección y Docente</div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section class="q-gutter-md">
          <q-input v-model="nuevaSeccion.codigoSeccion" label="Código Sección (Ej. 01-INF)" outlined dense class="bg-grey-1" />
          <q-input v-model="nuevaSeccion.materiaNombre" label="Materia" outlined dense class="bg-grey-1" />
          <q-input v-model="nuevaSeccion.aulaAsignada" label="Aula" outlined dense class="bg-grey-1" />
          <q-input v-model="nuevaSeccion.profesorNombre" label="Profesor Titular" outlined dense class="bg-grey-1" />
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated label="Guardar" color="vinotinto" @click="crearSeccion" class="text-weight-bold" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- MODAL: ASIGNAR HORARIO -->
    <q-dialog v-model="dialogHorario" persistent>
      <q-card style="width: 480px; border-radius: 16px;" class="q-pa-md">
        <q-card-section class="row items-center justify-between q-pb-none">
          <div class="text-h6 text-navy-dark text-weight-bold">Asignar Horario a Docente</div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section class="q-gutter-md">
          <q-select v-model="nuevoBloque.dia" :options="diasSemana" label="Día de la Semana" outlined dense class="bg-grey-1" />
          <q-select v-model="nuevoBloque.hora" :options="horasBloques" label="Bloque Horario" outlined dense class="bg-grey-1" />
          <q-select
            v-model="nuevoBloque.profesorId"
            :options="profesoresOptions"
            option-value="id"
            option-label="nombre"
            emit-value
            map-options
            label="Profesor Titular"
            outlined
            dense
            class="bg-grey-1"
            @update:model-value="nuevoBloque.materiaId = null"
          />
          <q-select
            v-model="nuevoBloque.materiaId"
            :options="materiasDelProfesor"
            option-value="id"
            option-label="nombre"
            emit-value
            map-options
            label="Materia del profesor"
            outlined
            dense
            class="bg-grey-1"
          />
          <q-input v-model="nuevoBloque.aula" label="Aula Asignada (Ej. LAB-01)" outlined dense class="bg-grey-1" />
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated label="Guardar Asignación" color="vinotinto" @click="guardarHorario" class="text-weight-bold q-px-md" />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-layout>

    <!-- Dialog Corte -->
    <q-dialog v-model="dialogCorte" persistent>
      <q-card style="min-width: 400px" class="rounded-xl">
        <q-card-section>
          <div class="text-h6 text-navy-dark">{{ formCorte.id ? 'Editar' : 'Nuevo' }} Corte Académico</div>
        </q-card-section>
        <q-card-section class="q-gutter-sm">
          <q-input v-model="formCorte.nombre" label="Nombre" outlined dense />
          <q-select v-model="formCorte.duracionMeses" :options="[2,3,4]" label="Duración (meses)" outlined dense emit-value map-options />
          <q-input v-model="formCorte.fechaInicio" label="Fecha inicio" type="date" outlined dense />
          <q-input v-model="formCorte.fechaFin" label="Fecha fin" type="date" outlined dense />
          <q-input v-model.number="formCorte.diasClaseSemana" label="Días de clase / semana" type="number" outlined dense />
          <q-input v-model.number="formCorte.porcentajeMaxInasistencia" label="% máx. inasistencia" type="number" outlined dense />
          <q-toggle v-model="formCorte.activo" label="Activar al guardar" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn unelevated color="vinotinto" label="Guardar" @click="guardarCorte" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Staff -->
    <q-dialog v-model="dialogStaff" persistent>
      <q-card style="min-width: 400px" class="rounded-xl">
        <q-card-section>
          <div class="text-h6 text-navy-dark">Crear cuenta de Staff</div>
        </q-card-section>
        <q-card-section class="q-gutter-sm">
          <q-input v-model="formStaff.nombre" label="Nombre completo" outlined dense />
          <q-input v-model="formStaff.email" label="Correo" type="email" outlined dense />
          <q-input v-model="formStaff.password" label="Contraseña" type="password" outlined dense />
          <q-select v-model="formStaff.rol" :options="['ADMIN','PROFESOR']" label="Rol" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn unelevated color="vinotinto" label="Crear" @click="crearStaff" />
        </q-card-actions>
      </q-card>
    </q-dialog>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';

const router = useRouter();
const $q = useQuasar();

const tabActiva = ref('materias');

const user = computed(() => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
});
const esSuperAdmin = computed(() => user.value?.rol === 'SUPER_ADMIN');

const dialogCorte = ref(false);
const dialogStaff = ref(false);
const cortesLista = ref([]);
const staffLista = ref([]);
const formCorte = ref({ id: null, nombre: '', duracionMeses: 3, fechaInicio: '', fechaFin: '', diasClaseSemana: 5, porcentajeMaxInasistencia: 25, activo: false });
const formStaff = ref({ nombre: '', email: '', password: '', rol: 'PROFESOR' });

const columnsCortes = [
  { name: 'nombre', label: 'Nombre', field: 'nombre', align: 'left' },
  { name: 'duracionMeses', label: 'Meses', field: 'duracionMeses', align: 'center' },
  { name: 'fechaInicio', label: 'Inicio', field: 'fechaInicio', align: 'center' },
  { name: 'fechaFin', label: 'Fin', field: 'fechaFin', align: 'center' },
  { name: 'porcentajeMaxInasistencia', label: '% Máx.', field: 'porcentajeMaxInasistencia', align: 'center' },
  { name: 'activo', label: 'Estado', field: 'activo', align: 'center' },
  { name: 'acciones', label: 'Acciones', field: 'acciones', align: 'center' },
];
const columnsStaff = [
  { name: 'nombre', label: 'Nombre', field: 'nombre', align: 'left' },
  { name: 'email', label: 'Email', field: 'email', align: 'left' },
  { name: 'rol', label: 'Rol', field: 'rol', align: 'center' },
  { name: 'acciones', label: 'Acciones', field: 'acciones', align: 'center' },
];

const abrirDialogCorte = () => {
  formCorte.value = { id: null, nombre: '', duracionMeses: 3, fechaInicio: '', fechaFin: '', diasClaseSemana: 5, porcentajeMaxInasistencia: 25, activo: false };
  dialogCorte.value = true;
};
const editarCorte = (c) => {
  formCorte.value = { ...c, id: c.id };
  dialogCorte.value = true;
};
const guardarCorte = async () => {
  try {
    if (formCorte.value.id) {
      await api.patch(`/cortes/${formCorte.value.id}`, formCorte.value);
    } else {
      await api.post('/cortes', formCorte.value);
    }
    $q.notify({ type: 'positive', message: 'Corte guardado' });
    dialogCorte.value = false;
    await cargarCortesYStaff();
  } catch (e) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error al guardar corte' });
  }
};
const activarCorte = async (id) => {
  try {
    await api.post(`/cortes/${id}/activar`);
    $q.notify({ type: 'positive', message: 'Corte activado' });
    await cargarCortesYStaff();
  } catch (e) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error' });
  }
};
const crearStaff = async () => {
  try {
    await api.post('/users/staff', formStaff.value);
    $q.notify({ type: 'positive', message: 'Staff creado' });
    dialogStaff.value = false;
    formStaff.value = { nombre: '', email: '', password: '', rol: 'PROFESOR' };
    await cargarCortesYStaff();
  } catch (e) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error al crear staff' });
  }
};
const eliminarStaff = async (id) => {
  try {
    await api.delete(`/users/${id}`);
    $q.notify({ type: 'warning', message: 'Usuario eliminado' });
    await cargarCortesYStaff();
  } catch (e) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error al eliminar' });
  }
};
const cargarCortesYStaff = async () => {
  try {
    const { data: cortes } = await api.get('/cortes');
    cortesLista.value = Array.isArray(cortes) ? cortes : [];
  } catch {}
  if (esSuperAdmin.value) {
    try {
      const { data: users } = await api.get('/users');
      const lista = Array.isArray(users) ? users : [];
      staffLista.value = lista.filter(u => u.rol === 'ADMIN' || u.rol === 'PROFESOR');
    } catch {}
  }
};

const tabSubAulas = ref('aulas');

const dialogMateria = ref(false);
const dialogAula = ref(false);
const dialogSeccion = ref(false);
const dialogHorario = ref(false);

const materiasGlobales = ref([]);
const profesoresOptions = ref([]);

// Aulas y Secciones
const aulas = ref([
  { id: 1, codigo: '101', nombre: 'Edificio A - Planta Baja', capacidad: 40 },
  { id: 2, codigo: '202', nombre: 'Edificio B - Primer Piso', capacidad: 35 },
  { id: 3, codigo: 'LAB-01', nombre: 'Laboratorio de Computación 1', capacidad: 25 }
]);

const secciones = ref([
  { id: 1, codigoSeccion: '01-INF', materiaNombre: 'Arquitectura de Software', aulaAsignada: 'LAB-01', profesorNombre: 'Dra. Carmen Rodríguez' }
]);

const nuevaAula = ref({ codigo: '', nombre: '', capacidad: 30 });
const nuevaSeccion = ref({ codigoSeccion: '', materiaNombre: '', aulaAsignada: '', profesorNombre: '' });
const formMateria = ref({ nombre: '', grupo: '', profesorId: null });

const estudiantesLista = ref([
]);

// Reportes y Alertas Académicas
const reportesEstudiantes = ref([
]);

const estudiantesEnRiesgo = computed(() => {
  return reportesEstudiantes.value.filter(est => est.porcentajeAsistencia < 75);
});



// Matriz Horaria
const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const horasBloques = ['07:00 AM - 09:15 AM', '09:30 AM - 11:45 AM', '01:00 PM - 03:15 PM', '03:30 PM - 05:45 PM'];

const columnsHorariosMatriz = [
  { name: 'hora', label: 'Bloque Horario', field: 'hora', align: 'left', style: 'width: 150px;' },
  { name: 'lunes', label: 'Lunes', field: 'lunes', align: 'center' },
  { name: 'martes', label: 'Martes', field: 'martes', align: 'center' },
  { name: 'miercoles', label: 'Miércoles', field: 'miercoles', align: 'center' },
  { name: 'jueves', label: 'Jueves', field: 'jueves', align: 'center' },
  { name: 'viernes', label: 'Viernes', field: 'viernes', align: 'center' }
];

const bloquesHorarios = ref([
  {
    id: 1,
    hora: '07:00 AM - 09:15 AM',
    lunes: { materia: 'Arquitectura de Software', profesor: 'Dra. Carmen Rodríguez', aula: 'LAB-01', semestre: '2026-I' },
    martes: null,
    miercoles: { materia: 'Arquitectura de Software', profesor: 'Dra. Carmen Rodríguez', aula: 'LAB-01', semestre: '2026-I' },
    jueves: null,
    viernes: null
  }
]);

const nuevoBloque = ref({
  dia: 'Lunes',
  hora: '07:00 AM - 09:15 AM',
  materiaId: null,
  profesorId: null,
  aula: '',
  semestre: '2026-I'
});

const columnsMaterias = [
  { name: 'nombre', label: 'ASIGNATURA', field: 'nombre', align: 'left', sortable: true },
  { name: 'grupo', label: 'GRUPO / SECCIÓN', field: 'grupo', align: 'left' },
  { name: 'profesor', label: 'PROFESOR TITULAR', field: 'profesor', align: 'left' },
  { name: 'acciones', label: 'ACCIONES', field: 'id', align: 'center' }
];

const columnsEstudiantes = [
  { name: 'nombre', label: 'ESTUDIANTE', field: 'nombre', align: 'left' },
  { name: 'email', label: 'CORREO', field: 'email', align: 'left' },
  { name: 'materia', label: 'MATERIA INSCRITA', field: 'materia', align: 'left' },
  { name: 'seccion', label: 'SECCIÓN', field: 'seccion', align: 'left' }
];

const columnsReportes = [
  { name: 'nombre', label: 'ESTUDIANTE', field: 'nombre', align: 'left', sortable: true },
  { name: 'materia', label: 'MATERIA', field: 'materia', align: 'left' },
  { name: 'totalClases', label: 'SESIONES', field: 'totalClases', align: 'center' },
  { name: 'porcentaje', label: '% ASISTENCIA', field: 'porcentajeAsistencia', align: 'left' },
  { name: 'estado', label: 'ESTADO ACADÉMICO', field: 'estado', align: 'center' }
];

const cargarDatosAdmin = async () => {
  try {
    // 1. Cargar estudiantes inscritos y reportes
    const { data: materias } = await api.get('/materias/con-estudiantes');
    
    let todosLosEstudiantes = [];
    let todosLosReportes = [];

    materias.forEach(materia => {
      if (materia.estudiantes && materia.estudiantes.length > 0) {
        materia.estudiantes.forEach(est => {
          todosLosEstudiantes.push({
            id: est.id,
            nombre: est.nombre,
            email: est.email,
            materia: materia.nombre,
            seccion: materia.grupo || 'N/A'
          });
        });
      }
    });
    estudiantesLista.value = todosLosEstudiantes;

    // Cargar reportes
    const reportesPromesas = materias.map(m => api.get(`/asistencias/reporte?materiaId=${m.id}`));
    const respuestasReportes = await Promise.all(reportesPromesas);
    respuestasReportes.forEach(res => {
      if (Array.isArray(res.data)) todosLosReportes.push(...res.data);
    });
    reportesEstudiantes.value = todosLosReportes;

    // 2. Cargar Asignaturas y Docentes
    const { data: todasLasMaterias } = await api.get('/materias');
    const materiasValidas = Array.isArray(todasLasMaterias) ? todasLasMaterias : (todasLasMaterias?.data || []);
    materiasGlobales.value = materiasValidas;

    // 3. Cargar Profesores para el dropdown
    const { data: usuarios } = await api.get("/users");
    const listaUsuarios = Array.isArray(usuarios) ? usuarios : (usuarios?.data || []);
    profesoresOptions.value = listaUsuarios.filter(u => u.rol === "PROFESOR" || u.role === "PROFESOR").map(u => ({
      id: u.id,
      nombre: u.nombre || u.name || u.email || "Sin nombre"
    }));

  } catch (error) {
    console.error("Error cargando datos del admin:", error);
  }
};




onMounted(() => {
  cargarDatosAdmin();
  cargarCortesYStaff();
});

const abrirModalMateria = () => {
  formMateria.value = { nombre: '', grupo: '', profesorId: null };
  dialogMateria.value = true;
};

const guardarAsignacionMateria = async () => {
  if (!formMateria.value.nombre || !formMateria.value.profesorId) {
    $q.notify({ color: 'negative', message: 'Complete los campos y seleccione un profesor', position: 'top' });
    return;
  }
  try {
    await api.post('/materias', formMateria.value);
    $q.notify({ color: 'navy-dark', textColor: 'white', message: '¡Materia creada y asignada con éxito!', icon: 'check_circle', position: 'top' });
    dialogMateria.value = false;
    cargarDatosAdmin();
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Error al guardar en el servidor', position: 'top' });
  }
};

const eliminarMateria = async (id) => {
  try {
    await api.delete(`/materias/${id}`);
    $q.notify({ color: 'warning', textColor: 'dark', message: 'Materia eliminada', position: 'top' });
    cargarDatosAdmin();
  } catch (error) {
    materiasGlobales.value = materiasGlobales.value.filter(m => m.id !== id);
  }
};

const crearAula = () => {
  if (!nuevaAula.value.codigo || !nuevaAula.value.nombre) return;
  aulas.value.push({ id: Date.now(), ...nuevaAula.value });
  $q.notify({ color: 'navy-dark', message: '¡Aula registrada con éxito!', icon: 'check_circle', position: 'top' });
  dialogAula.value = false;
  nuevaAula.value = { codigo: '', nombre: '', capacidad: 30 };
};

const eliminarAula = (id) => {
  aulas.value = aulas.value.filter(a => a.id !== id);
};

const crearSeccion = () => {
  if (!nuevaSeccion.value.codigoSeccion) return;
  secciones.value.push({ id: Date.now(), ...nuevaSeccion.value });
  $q.notify({ color: 'navy-dark', message: '¡Sección creada con éxito!', icon: 'check_circle', position: 'top' });
  dialogSeccion.value = false;
};

const eliminarSeccion = (id) => {
  secciones.value = secciones.value.filter(s => s.id !== id);
};

const guardarBloque = () => {
  if (!nuevoBloque.value.materia || !nuevoBloque.value.profesor || !nuevoBloque.value.aula) {
    $q.notify({ color: 'negative', message: 'Por favor complete todos los campos obligatorios', position: 'top' });
    return;
  }
  const diaKeyMap = { 'Lunes': 'lunes', 'Martes': 'martes', 'Miércoles': 'miercoles', 'Jueves': 'jueves', 'Viernes': 'viernes' };
  const key = diaKeyMap[nuevoBloque.value.dia];
  const fila = bloquesHorarios.value.find(b => b.hora === nuevoBloque.value.hora);

  if (fila) {
    fila[key] = {
      materia: nuevoBloque.value.materia,
      profesor: nuevoBloque.value.profesor,
      aula: nuevoBloque.value.aula,
      semestre: nuevoBloque.value.semestre
    };
    $q.notify({ color: 'navy-dark', textColor: 'white', message: '¡Horario asignado con éxito!', icon: 'check_circle', position: 'top' });
    dialogHorario.value = false;
  }
};

const logout = () => {
  localStorage.clear();
  router.push('/login');
};
const materiasDelProfesor = computed(() =>
  materiasGlobales.value.filter((m) => m.profesorId === nuevoBloque.value.profesorId)
);

const to24 = (h, m, ap) => {
  const hh = (parseInt(h, 10) % 12) + (ap.toUpperCase() === 'PM' ? 12 : 0);
  return String(hh).padStart(2, '0') + ':' + m;
};

const parseBloque = (label) => {
  const r = /(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(label || '');
  if (!r) return null;
  return { inicio: to24(r[1], r[2], r[3]), fin: to24(r[4], r[5], r[6]) };
};

const to12 = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return String(h12).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ' ' + (h >= 12 ? 'PM' : 'AM');
};

const construirMatriz = (lista) => {
  const filas = {};
  lista.forEach((h) => {
    const et = to12(h.horaInicio) + ' - ' + to12(h.horaFin);
    if (!filas[et]) {
      filas[et] = { id: et, hora: et, inicio: h.horaInicio, lunes: null, martes: null, miercoles: null, jueves: null, viernes: null };
    }
    const key = h.dia.toLowerCase();
    if (['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].includes(key)) {
      filas[et][key] = { materia: h.materia?.nombre, profesor: h.materia?.profesor?.nombre, aula: h.aula || '-' };
    }
  });
  return Object.values(filas).sort((a, b) => a.inicio.localeCompare(b.inicio));
};

const cargarHorarios = async () => {
  try {
    const res = await api.get('/horarios');
    bloquesHorarios.value = construirMatriz(res.data);
  } catch (error) {
    console.error('Error al cargar horarios:', error);
  }
};

onMounted(cargarHorarios);

const guardarHorario = async () => {
  const b = nuevoBloque.value;
  const t = parseBloque(b.hora);
  if (!b.profesorId || !b.materiaId || !t) {
    $q.notify({ color: 'negative', message: 'Seleccione profesor, materia y bloque horario', position: 'top' });
    return;
  }
  try {
    await api.post('/horarios', {
      materiaId: b.materiaId,
      dia: b.dia,
      horaInicio: t.inicio,
      horaFin: t.fin,
      aula: b.aula || undefined
    });
    $q.notify({ color: 'navy-dark', textColor: 'white', message: 'Horario asignado con exito', icon: 'check_circle', position: 'top' });
    dialogHorario.value = false;
    nuevoBloque.value.materiaId = null;
    nuevoBloque.value.aula = '';
    await cargarHorarios();
  } catch (error) {
    const msg = error.response?.data?.message;
    $q.notify({ color: 'negative', message: Array.isArray(msg) ? msg.join(', ') : (msg || 'Error al guardar el horario'), position: 'top' });
  }
};


const imprimirReporte = () => {
  window.print();
};
</script>

<style scoped>
.bg-vinotinto { background-color: #6b1d2f !important; }
.text-vinotinto { color: #6b1d2f !important; }
.bg-navy-dark { background-color: #1b2a47 !important; }
.text-navy-dark { color: #1b2a47 !important; }

.maxWidthContainer {
  max-width: 1300px;
  margin: 0 auto;
}

.rounded-xl {
  border-radius: 16px !important;
}

.border-subtle {
  border: 1px solid #edf2f7 !important;
}

.border-top-subtle {
  border-top: 1px solid #f1f5f9;
}
</style>


<style>

</style>



<style>
@media print {
  /* 1. Ocultar todo lo que no sea el reporte */
  .q-header, .q-drawer, .q-footer, .q-tabs, .q-tab, .q-btn, .q-banner, .q-pagination {
    display: none !important;
  }
  
  /* 2. Asegurar que el fondo sea blanco */
  body, .q-page, .q-page-container {
    background: white !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  /* 3. Darle un formato limpio a la tabla y quitarle sombras */
  .q-card, .q-table__card {
    box-shadow: none !important;
    border: none !important;
  }

  .q-table th {
    background-color: #f0f0f0 !important;
    color: #000 !important;
    border-bottom: 2px solid #000 !important;
    -webkit-print-color-adjust: exact;
  }
  
  .q-table td {
    border-bottom: 1px solid #ccc !important;
    color: #000 !important;
    -webkit-print-color-adjust: exact;
  }

  /* 4. Ajustar el margen de la hoja */
  @page {
    margin: 1.5cm;
  }
}
</style>
