<template>
  <div>
    <h1> Hello SSR + Hydration 🚀</h1>
    <button @click="count++">Number of clicks :  {{ count }}</button>
  </div>
</template>

<script setup>
import { ref } from "vue";
const count = ref(0);
</script>
