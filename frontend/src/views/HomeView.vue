<script setup lang="ts"></script>

<template>
  <main class="home">
    <nav class="menu">
      <RouterLink to="/profilo">Profilo</RouterLink>
      <RouterLink to="/impostazioni">Impostazioni</RouterLink>
    </nav>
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
.menu {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: flex-start;
}
.menu a {
  display: inline-block;
  min-height: 3.2rem;
  color: #1a4d8f;
  font-weight: 600;
  font-size: 1.2rem;
}
</style>
