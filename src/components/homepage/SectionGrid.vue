<script setup lang="ts">
import LinkCard from './LinkCard.vue'
import type { SectionModel, SupportedLocale } from './types'

defineProps<{
  sections: SectionModel[]
  locale: SupportedLocale
}>()
</script>

<template>
  <div class="section-grid">
    <section
      v-for="section in sections"
      :key="section.id"
      class="section-grid__section"
    >
      <header class="section-grid__header">
        <h2 class="section-grid__title">
          {{ section.title[locale] }}
        </h2>
      </header>

      <div class="section-grid__links">
        <LinkCard
          v-for="link in section.links"
          :key="link.id"
          :link="link"
          :locale="locale"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.section-grid {
  display: grid;
  gap: 1.55rem 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}

.section-grid__section {
  display: grid;
  gap: 0.82rem;
  align-content: start;
  padding: 0;
  border: 0;
  background: transparent;
}

.section-grid__header {
  display: block;
  width: 100%;
}

.section-grid__title {
  display: block;
  margin: 0;
  width: 100%;
  color: var(--homepage-heading);
  font-size: 0.92rem;
  font-weight: 700;
  text-align: left;
  justify-self: start;
}

.section-grid__links {
  display: grid;
  gap: 0.34rem;
  grid-auto-rows: minmax(46px, auto);
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 720px) {
  .section-grid {
    grid-template-columns: 1fr;
  }

  .section-grid__section {
    justify-items: stretch;
  }

  .section-grid__header {
    width: auto;
    justify-self: start;
  }

  .section-grid__title {
    width: auto;
    text-align: left;
  }

  .section-grid__links {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    width: 100%;
  }
}
</style>
