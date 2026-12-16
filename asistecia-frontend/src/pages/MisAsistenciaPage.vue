<template>
  <q-layout view="lHh Lpr lFf" class="bg-grey-1">
    <q-header elevated class="bg-white text-dark q-px-md" style="border-bottom: 2px solid #1b2a47;">
      <q-toolbar class="q-py-sm">
        <q-toolbar-title class="row items-center q-gutter-md">
          <q-avatar rounded color="navy-dark" text-color="white" icon="school" size="md" class="shadow-1" />
          <div>
            <div class="text-weight-bold text-subtitle1 text-navy-dark">Campus Virtual - Estudiante</div>
            <div class="text-caption text-grey-6">Plataforma de Control Académico</div>
          </div>
        </q-toolbar-title>
        <div class="row items-center q-gutter-md">
          <div v-if="user" class="text-right">
            <div class="text-weight-bold text-navy-dark text-body2">{{ user.nombre }}</div>
            <q-badge color="orange-1" text-color="orange-9" class="text-weight-bold q-mt-xs">ESTUDIANTE</q-badge>
          </div>
          <q-btn flat rounded color="vinotinto" icon="logout" label="Salir" @click="logout" class="bg-red-1 q-px-md text-weight-medium" />
        </div>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-lg q-pa-md-xl maxWidthContainer">
        <!-- Banner del corte activo -->
        <q-banner
          v-if="corteActivo"
          rounded
          class="bg-navy-dark text-white q-mb-lg shadow-2"
        >
          <template v-slot:avatar>
            <q-icon name="event" color="white" size="md" />
          </template>
          <div class="text-subtitle1 text-weight-bold">{{ corteActivo.nombre }}</div>
          <div class="text-caption">
            Corte activo: {{ formatDate(corteActivo.fechaInicio) }} — {{ formatDate(corteActivo.fechaFin) }}
            · Límite de inasistencia: {{ corteActivo.porcentajeMaxInasistencia }}%
          </div>
        </q-banner>
        <q-banner v-else dense rounded class="bg-orange-1 text-orange-9 q-mb-lg">
          No hay un corte académico activo. Consulta con administración.
        </q-banner>

        <div class="row q-mb-lg items-center">
          <q-tabs
            v-model="tabActiva"
            dense
            class="text-grey-7 bg-white rounded-xl shadow-1 q-pa-xs border-subtle"
            active-color="navy-dark"
            indicator-color="vinotinto"
            align="left"
            narrow-indicator
          >
            <q-tab name="materias" icon="menu_book" label="Mis Materias" class="text-weight-bold q-px-md" />
            <q-tab name="riesgo" icon="warning" label="Estado de Asistencia" class="text-weight-bold q-px-md" />
          </q-tabs>
          <q-space />
          <q-btn
            color="vinotinto"
            icon="add"
            label="Inscribirse a Materia"
            unelevated
            rounded
            class="text-weight-bold"
            @click="abrirDialogInscribir"
          />
        </div>

        <q-tab-panels v-model="tabActiva" animated class="bg-transparent">
          <!-- Materias inscritas -->
          <q-tab-panel name="materias" class="q-px-none">
            <div v-if="loading" class="text-center q-pa-xl"><q-spinner color="vinotinto" size="40px" /></div>
            <div v-else-if="materias.length === 0" class="text-center q-pa-xl text-grey-6">
              No estás inscrito en ninguna materia. Usa el botón «Inscribirse a Materia».
            </div>
            <div v-else class="row q-col-gutter-md">
              <div v-for="m in materias" :key="m.id" class="col-12 col-md-6 col-lg-4">
                <q-card flat bordered class="rounded-xl shadow-1">
                  <q-card-section>
                    <div class="text-subtitle1 text-weight-bold text-navy-dark">{{ m.nombre }}</div>
                    <div class="text-caption text-grey-6">Grupo: {{ m.grupo || '—' }}</div>
                    <div class="text-caption text-grey-7 q-mt-xs">
                      Profesor: {{ m.profesor?.nombre || '—' }}
                    </div>
                  </q-card-section>
                  <q-card-actions align="right">
                    <q-btn
                      flat
                      dense
                      color="negative"
                      label="Desinscribir"
                      icon="remove_circle_outline"
                      @click="desinscribir(m.id)"
                    />
                  </q-card-actions>
                </q-card>
              </div>
            </div>
          </q-tab-panel>

          <!-- Estado de riesgo -->
          <q-tab-panel name="riesgo" class="q-px-none">
            <div v-if="loadingResumen" class="text-center q-pa-xl"><q-spinner color="vinotinto" size="40px" /></div>
            <div v-else-if="resumenMaterias.length === 0" class="text-center q-pa-xl text-grey-6">
              Sin datos de asistencia aún.
            </div>
            <div v-else class="row q-col-gutter-md">
              <div v-for="r in resumenMaterias" :key="r.materiaId" class="col-12 col-md-6">
                <q-card flat bordered class="rounded-xl shadow-1">
                  <q-card-section>
                    <div class="row items-center justify-between">
                      <div class="text-subtitle1 text-weight-bold text-navy-dark">{{ r.nombre }}</div>
                      <q-badge
                        :color="badgeColor(r.estado)"
                        :label="badgeLabel(r.estado)"
                        class="text-weight-bold"
                      />
                    </div>
                    <div class="text-caption text-grey-6 q-mt-xs">
                      Profesor: {{ r.profesor || '—' }} · Grupo: {{ r.grupo || '—' }}
                    </div>
                    <q-separator class="q-my-sm" />
                    <div class="row q-col-gutter-sm text-body2">
                      <div class="col-6">Total clases del corte: <strong>{{ r.totalClasesCorte }}</strong></div>
                      <div class="col-6">Asistencias: <strong>{{ r.asistencias }}</strong></div>
                      <div class="col-6">Inasistencias: <strong class="text-negative">{{ r.inasistencias }}</strong></div>
                      <div class="col-6">
                        % Fallas:
                        <strong :class="r.porcentajeInasistencia >= r.limitePermitido * 0.75 ? 'text-negative' : ''">
                          {{ r.porcentajeInasistencia }}%
                        </strong>
                        <span class="text-caption text-grey-6"> (límite {{ r.limitePermitido }}%)</span>
                      </div>
                    </div>
                    <q-linear-progress
                      class="q-mt-md"
                      size="8px"
                      rounded
                      :value="Math.min(r.porcentajeInasistencia / 100, 1)"
                      :color="progressColor(r.estado)"
                    />
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </q-page>
    </q-page-container>

    <!-- Dialog Inscribirse -->
    <q-dialog v-model="dialogInscribir" persistent>
      <q-card style="min-width: 420px; max-width: 560px" class="rounded-xl">
        <q-card-section class="row items-center">
          <div class="text-h6 text-navy-dark text-weight-bold">Inscribirse a Materia</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-separator />
        <q-card-section style="max-height: 400px" class="scroll">
          <div v-if="loadingDisponibles" class="text-center q-pa-md"><q-spinner color="vinotinto" /></div>
          <div v-else-if="disponibles.length === 0" class="text-grey-6 text-center q-pa-md">
            No hay materias disponibles en el corte activo.
          </div>
          <q-list v-else separator>
            <q-item v-for="d in disponibles" :key="d.id">
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ d.nombre }}</q-item-label>
                <q-item-label caption>
                  Grupo {{ d.grupo || '—' }} · Prof. {{ d.profesor?.nombre || '—' }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  dense
                  unelevated
                  color="vinotinto"
                  label="Inscribirme"
                  :loading="inscribiendoId === d.id"
                  @click="inscribir(d.id)"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';

const router = useRouter();
const $q = useQuasar();

const user = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
});

const tabActiva = ref('materias');
const loading = ref(false);
const loadingResumen = ref(false);
const loadingDisponibles = ref(false);
const materias = ref<any[]>([]);
const resumenMaterias = ref<any[]>([]);
const corteActivo = ref<any>(null);
const dialogInscribir = ref(false);
const disponibles = ref<any[]>([]);
const inscribiendoId = ref<string | null>(null);

function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function badgeColor(estado: string) {
  if (estado === 'REPROBADO_POR_INASISTENCIA') return 'negative';
  if (estado === 'EN_PELIGRO') return 'warning';
  return 'positive';
}

function badgeLabel(estado: string) {
  if (estado === 'REPROBADO_POR_INASISTENCIA') return 'Reprobado por inasistencia';
  if (estado === 'EN_PELIGRO') return 'En peligro de reprobar';
  return 'Regular';
}

function progressColor(estado: string) {
  if (estado === 'REPROBADO_POR_INASISTENCIA') return 'negative';
  if (estado === 'EN_PELIGRO') return 'warning';
  return 'positive';
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login');
}

async function cargarMaterias() {
  loading.value = true;
  try {
    const { data } = await api.get('/materias/mis-materias');
    materias.value = data;
  } catch (e: any) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error al cargar materias' });
  } finally {
    loading.value = false;
  }
}

async function cargarResumen() {
  loadingResumen.value = true;
  try {
    const { data } = await api.get('/materias/mi-resumen-asistencia');
    corteActivo.value = data.corteActivo;
    resumenMaterias.value = data.materias || [];
  } catch (e: any) {
    // fallback: intentar solo corte activo
    try {
      const { data } = await api.get('/cortes/activo');
      corteActivo.value = data;
    } catch { /* ignore */ }
  } finally {
    loadingResumen.value = false;
  }
}

async function abrirDialogInscribir() {
  dialogInscribir.value = true;
  loadingDisponibles.value = true;
  try {
    const { data } = await api.get('/materias/disponibles');
    disponibles.value = data;
  } catch (e: any) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'Error al cargar oferta' });
  } finally {
    loadingDisponibles.value = false;
  }
}

async function inscribir(materiaId: string) {
  inscribiendoId.value = materiaId;
  try {
    await api.post(`/materias/${materiaId}/inscribir`, {});
    $q.notify({ type: 'positive', message: 'Inscripción exitosa' });
    dialogInscribir.value = false;
    await Promise.all([cargarMaterias(), cargarResumen()]);
  } catch (e: any) {
    $q.notify({ type: 'negative', message: e?.response?.data?.message || 'No se pudo inscribir' });
  } finally {
    inscribiendoId.value = null;
  }
}

async function desinscribir(materiaId: string) {
  $q.dialog({
    title: 'Confirmar',
    message: '¿Deseas desinscribirte de esta materia? Solo es posible si no tienes asistencias registradas.',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`/materias/${materiaId}/desinscribir`);
      $q.notify({ type: 'positive', message: 'Te has desinscrito' });
      await Promise.all([cargarMaterias(), cargarResumen()]);
    } catch (e: any) {
      $q.notify({ type: 'negative', message: e?.response?.data?.message || 'No se pudo desinscribir' });
    }
  });
}

onMounted(() => {
  cargarMaterias();
  cargarResumen();
});
</script>

<style scoped>
.bg-navy-dark { background-color: #1b2a47 !important; }
.text-navy-dark { color: #1b2a47 !important; }
.maxWidthContainer { max-width: 1200px; margin: 0 auto; }
.rounded-xl { border-radius: 16px !important; }
.border-subtle { border: 1px solid #edf2f7 !important; }
</style>
