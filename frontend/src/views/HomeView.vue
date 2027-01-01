<script setup lang="ts"></script>

<template>
  <main class="home">
    <h1>Benvenuto in Virgilio</h1>
    <p>Accedi con SPID o CIE per consultare il tuo profilo.</p>
    <RouterLink to="/profilo">Vai al profilo</RouterLink>
  </main>
</template>

<style scoped>
.home {
  max-width: 46rem;
  margin: 0 auto;
  padding: 2rem 1.25rem;
  font-size: 1.2rem;
  line-height: 1.6;
}
a {
  color: #1a4d8f;
  font-weight: 600;
}
</style>
