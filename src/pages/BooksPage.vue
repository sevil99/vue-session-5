<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import BookDialog from '../components/BookDialog.vue'

const $q = useQuasar()

const books = useLocalStorage('books', [
  { id: 1, title: 'Братья Карамазовы', genre: 'Роман', pages: 896, read: false },
  { id: 2, title: 'Бесы', genre: 'Роман', pages: 800, read: false },
  { id: 3, title: 'Записки из Мёртвого дома', genre: 'Повесть', pages: 384, read: false },
])
const filter = ref('')
const dialogOpen = ref(false)

const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true },
  { name: 'pages', label: 'Страниц', field: 'pages', align: 'center', sortable: true },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center' },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

function addBook({ title, genre, pages }) {
  const nextId = books.value.reduce((m, book) => Math.max(m, book.id), 0) + 1
  books.value.push({ id: nextId, title, genre, pages, read: false })
  $q.notify({ type: 'positive', message: `Книга «${title}» добавлена` })
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить книгу «${row.title}»?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    books.value = books.value.filter((book) => book.id !== row.id)
    $q.notify({ type: 'info', message: 'Книга удалена' })
  })
}
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none q-mb-md">Каталог книг</h1>

    <q-table
      :rows="books"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :rows-per-page-options="[0, 5, 10, 20]"
      no-data-label="Книг нет"
      flat
      bordered
    >
      <template #top-right>
        <div class="row items-center q-gutter-sm">
          <q-input
            v-model="filter"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
            aria-label="Поиск книг"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn color="primary" icon="add" label="Добавить" @click="dialogOpen = true" />
        </div>
      </template>

      <template #body-cell-read="props">
        <q-td :props="props">
          <q-checkbox v-model="props.row.read" dense aria-label="Прочитана" />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat round dense color="negative" icon="delete"
            aria-label="Удалить книгу"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <BookDialog v-model="dialogOpen" @save="addBook" />
  </q-page>
</template>
