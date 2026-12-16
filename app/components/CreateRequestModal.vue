<script setup lang="ts">
import type { Priority } from '~/types'
import type { ApiCustomer } from '~/types/api'
const { data: customers } = await useFetch<ApiCustomer[]>('/api/customers')
const customerId = ref('')

const open = defineModel<boolean>('open', { required: true })
const { create } = useRequests()
const router = useRouter()

const title = ref('')
const description = ref('')
const priority = ref<Priority>('medium')
const touched = ref(false)

const titleError = computed(() => touched.value && title.value.trim().length < 5 ? 'Введите тему не короче 5 символов' : '')

watch(open, (v) => {
  if (v) { title.value = ''; description.value = ''; priority.value = 'medium'; touched.value = false }
})

const submitError = ref('')
const submitting = ref(false)
async function submit() {
  touched.value = true
  if (title.value.trim().length < 5) return
  submitting.value = true
  submitError.value = ''
  try {
  const r = await create({ title: title.value.trim(), description: description.value.trim() || 'Описание не указано.', priority: priority.value, customerId: customerId.value || undefined })
  open.value = false
  await router.push(`/requests/${r.id}`)
  } catch { submitError.value = 'Не удалось создать заявку. Попробуйте ещё раз.' } finally { submitting.value = false }
}
</script>

<template>
  <BaseModal :open="open" title="Новая заявка" @close="open = false">
    <form class="stack" novalidate @submit.prevent="submit">
      <div class="field">
        <label for="n-title">Тема</label>
        <input id="n-title" v-model="title" class="input" data-autofocus :aria-invalid="!!titleError" aria-describedby="n-title-err" placeholder="Кратко опишите проблему">
        <span id="n-title-err" class="field__error" role="alert">{{ titleError }}</span>
      </div>
      <div class="field"><label for="n-customer">Клиент</label><select id="n-customer" v-model="customerId" class="select"><option value="">Выберите клиента</option><option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option></select></div>
      <div class="field">
        <label for="n-priority">Приоритет</label>
        <select id="n-priority" v-model="priority" class="select">
          <option v-for="o in priorityOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </div>
      <div class="field">
        <label for="n-desc">Описание</label>
        <textarea id="n-desc" v-model="description" class="textarea" placeholder="Что произошло и как воспроизвести" />
      </div>
      <p v-if="submitError" role="alert">{{ submitError }}</p>
      <div class="modal__actions">
        <BaseButton variant="ghost" @click="open = false">Отмена</BaseButton>
        <BaseButton type="submit" :disabled="submitting">Создать</BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
