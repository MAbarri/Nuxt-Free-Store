<script setup lang="ts">
/**
 * Icon links to the store's social profiles (Settings → Social media).
 * Renders nothing if none are configured — safe to drop in anywhere
 * (product landing pages, footer) without a v-if guard at the call site.
 */
const { data: settings } = await useAsyncData('social-links-settings', () => apiFetch<any>('/api/store-settings'))

const links = computed(() => {
  const social = settings.value?.socialLinks ?? {}
  return [
    { key: 'instagram', href: social.instagram, icon: 'i-simple-icons-instagram', label: 'Instagram' },
    { key: 'facebook', href: social.facebook, icon: 'i-simple-icons-facebook', label: 'Facebook' },
    { key: 'tiktok', href: social.tiktok, icon: 'i-simple-icons-tiktok', label: 'TikTok' },
  ].filter(link => !!link.href)
})
</script>

<template>
  <div v-if="links.length" class="flex items-center gap-4">
    <a
      v-for="link in links" :key="link.key"
      :href="link.href" target="_blank" rel="noopener noreferrer"
      :aria-label="link.label"
      class="flex size-9 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition-colors hover:border-stone-900 hover:text-stone-900"
    >
      <UIcon :name="link.icon" class="size-4" />
    </a>
  </div>
</template>
