<script setup>
import { reactive, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['save'])

const form = reactive({ title: '', genre: '', pages: '' })

watch(show, (isOpen) => {
  if (!isOpen) return
  form.title = ''
  form.genre = ''
  form.pages = ''
})

const titleRules = [
  (val) => !!val?.trim() || 'Введите название',
]

const genreRules = [
  (val) => !!val?.trim() || 'Введите жанр',
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Введите количество страниц',
  (val) => (Number.isSafeInteger(Number(val)) && Number(val) > 0) || 'Введите целое число больше нуля',
]

function onSubmit() {
  emit('save', {
    title: form.title.trim(),
    genre: form.genre.trim(),
    pages: Number(form.pages),
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="width: 340px; max-width: 100%">
      <q-card-section>
        <div class="text-h6">Добавление книги</div>
      </q-card-section>

      <q-form novalidate @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input v-model="form.title" label="Название" outlined autofocus :rules="titleRules" />
          <q-input v-model="form.genre" label="Жанр" outlined :rules="genreRules" />
          <q-input
            v-model="form.pages"
            label="Страниц"
            type="number"
            outlined
            :rules="pagesRules"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup />
          <q-btn color="primary" label="Добавить" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
