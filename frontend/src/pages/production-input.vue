<script setup>
import ProductionInput from '@/views/pages/tables/ProductionInput.vue'
</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard>
        <VCardTitle class="text-h5">
          Production Input Data
        </VCardTitle>
        <!-- <VCardText>
          Input daily production data for welding lines to monitor achievement rate.
        </VCardText> -->
        <ProductionInput />
      </VCard>
    </VCol>
  </VRow>
</template>