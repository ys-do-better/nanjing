<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>✍️ 评价 · {{ marker.name }}</h3>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <div class="review-form">
          <div class="form-row">
            <label>我的评分</label>
            <div class="star-rating">
              <span v-for="n in 5" :key="n" class="star" :class="{ active: n <= rating }" @click="rating = n">★</span>
              <span class="rating-text">{{ rating ? ['','一般','尚可','不错','很好','超赞'][rating] : '点星评分' }}</span>
            </div>
          </div>

          <div class="form-group">
            <label>体验感受</label>
            <textarea v-model="text" class="form-control" rows="3" :placeholder="`说说在${marker.name}的体验吧～`"></textarea>
          </div>

          <div class="form-group">
            <label>配图（最多3张）</label>
            <div class="img-upload">
              <div v-for="(img, i) in images" :key="i" class="img-preview">
                <img :src="img" @click="previewImg(img)" />
                <button class="img-del" @click="images.splice(i, 1)">✕</button>
              </div>
              <label v-if="images.length < 3" class="img-add">
                <input type="file" accept="image/*" multiple @change="onUpload" hidden />
                <span>📷</span>
              </label>
            </div>
          </div>

          <button class="btn btn-accent submit-btn" :disabled="!rating" @click="submit">发表评价</button>
        </div>

        <div v-if="marker.reviews?.length" class="reviews-list">
          <h4>全部评价 ({{ marker.reviews.length }})</h4>
          <div v-for="r in marker.reviews" :key="r.id" class="review-item">
            <div class="ri-head">
              <span class="ri-stars">{{ '★'.repeat(r.rating) }}<span class="empty">{{ '★'.repeat(5 - r.rating) }}</span></span>
              <span class="ri-date">{{ r.date }}</span>
              <button class="ri-del" @click="$emit('delete-review', r.id)">删除</button>
            </div>
            <p v-if="r.text" class="ri-text">{{ r.text }}</p>
            <div v-if="r.images?.length" class="ri-images">
              <img v-for="(img, i) in r.images" :key="i" :src="img" @click="previewImg(img)" />
            </div>
          </div>
        </div>
        <div v-else class="no-review">还没有评价，来写下第一条吧～</div>
      </div>
    </div>

    <div v-if="previewUrl" class="img-viewer" @click="previewUrl = null">
      <img :src="previewUrl" />
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

async function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const maxW = 800
        let w = img.width, h = img.height
        if (w > maxW) { h = h * maxW / w; w = maxW }
        const canvas = document.createElement('canvas')
        canvas.width = w; canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.7))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

export default {
  props: { marker: { type: Object, required: true } },
  emits: ['close', 'submit', 'delete-review'],
  setup(props, { emit }) {
    const rating = ref(0)
    const text = ref('')
    const images = ref([])
    const previewUrl = ref(null)

    async function onUpload(e) {
      const files = Array.from(e.target.files).slice(0, 3 - images.value.length)
      for (const f of files) {
        const compressed = await compressImage(f)
        images.value.push(compressed)
      }
      e.target.value = ''
    }

    function submit() {
      if (!rating.value) return
      emit('submit', { rating: rating.value, text: text.value.trim(), images: [...images.value] })
      rating.value = 0
      text.value = ''
      images.value = []
    }

    function previewImg(url) { previewUrl.value = url }

    return { rating, text, images, previewUrl, onUpload, submit, previewImg }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.review-form { background: var(--color-paper-2); padding: 14px; border-radius: var(--radius-md); margin-bottom: 18px; }
.form-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.form-row label { font-size: 13px; font-weight: 500; }
.rating-text { font-size: 13px; color: var(--color-text-light); margin-left: 8px; }
.img-upload { display: flex; gap: 8px; flex-wrap: wrap; }
.img-preview { position: relative; width: 72px; height: 72px; border-radius: var(--radius-sm); overflow: hidden; }
.img-preview img { width: 100%; height: 100%; object-fit: cover; cursor: pointer; }
.img-del { position: absolute; top: 2px; right: 2px; width: 18px; height: 18px; border-radius: 50%; background: rgba(0,0,0,0.6); color: #fff; font-size: 10px; }
.img-add { width: 72px; height: 72px; border: 1.5px dashed var(--color-border); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; font-size: 24px; color: var(--color-text-light); cursor: pointer; }
.img-add:hover { border-color: var(--color-accent); color: var(--color-accent); }
.submit-btn { width: 100%; margin-top: 4px; }
.reviews-list h4 { font-size: 14px; color: var(--color-ink); margin-bottom: 10px; }
.review-item { padding: 12px 0; border-bottom: 1px solid var(--color-border); }
.review-item:last-child { border-bottom: none; }
.ri-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.ri-stars { color: var(--color-gold); font-size: 13px; }
.ri-stars .empty { color: #d6d3d1; }
.ri-date { font-size: 12px; color: var(--color-text-light); }
.ri-del { margin-left: auto; font-size: 12px; color: var(--color-danger); }
.ri-text { font-size: 14px; color: var(--color-text); margin-bottom: 6px; }
.ri-images { display: flex; gap: 6px; }
.ri-images img { width: 60px; height: 60px; object-fit: cover; border-radius: 6px; cursor: pointer; }
.no-review { text-align: center; color: var(--color-text-light); padding: 16px; font-size: 14px; }
.img-viewer { position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 3000; padding: 20px; }
.img-viewer img { max-width: 100%; max-height: 100%; border-radius: 8px; }
</style>