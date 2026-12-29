<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <header class="intestazione">
    <nav aria-label="Navigazione principale">
      <RouterLink class="voce-menu" to="/preferenze">Preferenze</RouterLink>
    </nav>
  </header>
  <RouterView />
</template>

<style scoped>
.intestazione {
  background: #16232e;
  padding: 1rem 1.5rem;
}

.voce-menu {
  display: inline-block;
  min-height: 48px;
  padding: 0.6rem 1.25rem;
  font-size: 1.15rem;
  font-weight: 700;
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.voce-menu:focus-visible {
  outline: 4px solid #ffbf69;
  outline-offset: 3px;
}
</style>
