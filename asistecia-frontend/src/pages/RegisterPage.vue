<!-- src/pages/RegisterPage.vue -->
<template>
  <q-layout view="lHh Lpr lFf" class="bg-login-container">
    <q-page-container>
      <q-page class="flex flex-center q-pa-md">
        <q-card flat class="bg-white rounded-xl shadow-3 register-card border-subtle">
          <div class="row full-height">
            <!-- Columna Izquierda -->
            <div class="col-12 col-md-5 bg-navy-dark text-white q-pa-xl flex flex-center column justify-between rounded-left-xl print-hide">
              <div>
                <q-avatar rounded color="vinotinto" text-color="white" icon="person_add" size="lg" class="shadow-2 q-mb-md" />
                <div class="text-h5 text-weight-bold q-mt-sm">Registro de Estudiantes</div>
                <div class="text-caption text-grey-4 q-mt-xs">
                  Únete al Sistema Inteligente de Control de Asistencia. El registro público es exclusivo para estudiantes.
                </div>
              </div>
              <div class="text-caption text-grey-5">
                NestJS • PostgreSQL • Quasar Vue 3
              </div>
            </div>

            <!-- Columna Derecha -->
            <div class="col-12 col-md-7 q-pa-lg q-pa-md-xl flex column justify-center">
              <div class="q-mb-md">
                <div class="text-h5 text-weight-bold text-navy-dark">Crear cuenta de estudiante</div>
                <div class="text-caption text-grey-6">
                  Solo estudiantes pueden registrarse aquí. Profesores y administradores son creados por el Super Administrador.
                </div>
              </div>

              <q-banner dense rounded class="bg-blue-1 text-navy-dark q-mb-md" icon="info">
                Tu cuenta se creará automáticamente con el rol <strong>ESTUDIANTE</strong>.
              </q-banner>

              <q-form @submit.prevent="handleRegister" class="q-gutter-sm">
                <q-input
                  v-model="form.nombre"
                  label="Nombre completo"
                  outlined
                  dense
                  class="bg-grey-1 rounded-borders"
                  :rules="[val => !!val || 'El nombre es obligatorio']"
                >
                  <template v-slot:prepend>
                    <q-icon name="badge" color="vinotinto" />
                  </template>
                </q-input>

                <q-input
                  v-model="form.email"
                  label="Correo electrónico institucional"
                  type="email"
                  outlined
                  dense
                  class="bg-grey-1 rounded-borders"
                  :rules="[
                    val => !!val || 'El correo es obligatorio',
                    val => /.+@.+\..+/.test(val) || 'Correo no válido'
                  ]"
                >
                  <template v-slot:prepend>
                    <q-icon name="email" color="vinotinto" />
                  </template>
                </q-input>

                <q-input
                  v-model="form.password"
                  label="Contraseña"
                  :type="showPwd ? 'text' : 'password'"
                  outlined
                  dense
                  class="bg-grey-1 rounded-borders"
                  :rules="[
                    val => !!val || 'La contraseña es obligatoria',
                    val => val.length >= 6 || 'Mínimo 6 caracteres'
                  ]"
                >
                  <template v-slot:prepend>
                    <q-icon name="lock" color="vinotinto" />
                  </template>
                  <template v-slot:append>
                    <q-icon
                      :name="showPwd ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      @click="showPwd = !showPwd"
                    />
                  </template>
                </q-input>

                <q-input
                  v-model="form.confirmPassword"
                  label="Confirmar contraseña"
                  :type="showPwd ? 'text' : 'password'"
                  outlined
                  dense
                  class="bg-grey-1 rounded-borders"
                  :rules="[
                    val => !!val || 'Confirma tu contraseña',
                    val => val === form.password || 'Las contraseñas no coinciden'
                  ]"
                >
                  <template v-slot:prepend>
                    <q-icon name="lock_outline" color="vinotinto" />
                  </template>
                </q-input>

                <q-btn
                  type="submit"
                  label="Registrarme como estudiante"
                  color="vinotinto"
                  class="full-width q-mt-md text-weight-bold"
                  :loading="loading"
                  unelevated
                  rounded
                />

                <div class="text-center q-mt-md">
                  <span class="text-grey-7">¿Ya tienes cuenta?</span>
                  <router-link to="/login" class="text-vinotinto text-weight-bold q-ml-xs">
                    Iniciar sesión
                  </router-link>
                </div>
              </q-form>
            </div>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import api from '../services/api';

const router = useRouter();
const $q = useQuasar();

const loading = ref(false);
const showPwd = ref(false);

const form = reactive({
  nombre: '',
  email: '',
  password: '',
  confirmPassword: '',
});

async function handleRegister() {
  if (form.password !== form.confirmPassword) {
    $q.notify({ type: 'negative', message: 'Las contraseñas no coinciden' });
    return;
  }

  loading.value = true;
  try {
    // Nunca enviamos rol: el backend fuerza ESTUDIANTE
    await api.post('/auth/register', {
      nombre: form.nombre.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    });

    $q.notify({
      type: 'positive',
      message: 'Cuenta de estudiante creada. Ya puedes iniciar sesión.',
      timeout: 3000,
    });
    router.push('/login');
  } catch (err: any) {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      'Error al registrar. Intenta de nuevo.';
    $q.notify({ type: 'negative', message: Array.isArray(msg) ? msg.join(', ') : msg });
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.bg-navy-dark { background-color: #1b2a47 !important; }
.text-navy-dark { color: #1b2a47 !important; }
.text-vinotinto { color: #8b1e3f !important; }
.bg-login-container {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}
.register-card {
  width: 900px;
  max-width: 100%;
  min-height: 520px;
  overflow: hidden;
}
.rounded-xl { border-radius: 20px !important; }
.rounded-left-xl {
  border-top-left-radius: 20px;
  border-bottom-left-radius: 20px;
}
.border-subtle { border: 1px solid #edf2f7 !important; }
</style>
