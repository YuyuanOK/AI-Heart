<template>
  <el-dialog 
    :title="isEdit ? '编辑文章' : '文章详情' " 
    v-model="dialogVisible"
    width="50%"
    @close="handleClose"
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120">
      <el-form-item label="文章标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable></el-input>
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择分类">
          <el-option v-for="item in categories" :key="item.id" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="文章摘要" prop="summary">
        <el-input type="textarea" v-model="formData.summary" placeholder="请输入文章摘要(可选)" maxlength="1000" show-word-limit :rows="4"></el-input>
      </el-form-item>
      <el-form-item label="标签" prop="tags">
        <el-select v-model="formData.tagArray" placeholder="请输入文章标签（逗号分割）" multiple filterable allow-create style="width: 100%;">
          <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="封面图片" >
          <div class="cover-upload">
            <el-upload
              class="avatar-uploader"
              action="#"
              :before-upload="beforeUpload"
              :http-request="handleUploadRequest"
              :show-file-list="false"
              accept="image/*"
            >
              <div v-if="!imgUrl" class="cover-placeholder">
                <p>点击上传封面</p>
              </div>
              <img v-else :src="imgUrl" class="cover-image" alt="封面图片">
            </el-upload>
            <div v-if="imgUrl" class="cover-remove">
              <el-button type="danger" size="small" @click="handleRemove">
                移除封面
              </el-button>
            </div>
          </div>
      </el-form-item>
      <el-form-item label="文章内容" prop="content">
        <el-input v-model="formData.title" placeholder="请输入文章标题"></el-input>
      </el-form-item>
      <el-form-item>
        <RichTextEditor 
          v-model="formData.content" 
          placeholder="请输入文章内容,支持富文本格式\n\n可以使用加粗、斜体、列表、标题等格式来丰富文章内容"
          :maxCharCount="5000"
          @change="handleContentChange"
          @created="handleEditorCreated"
          min-height="400px"
        >

        </RichTextEditor>
      </el-form-item>
    </el-form>
    <div v-if="btnPreview">
      <h3>内容预览</h3>
      <div v-html="formData.content"></div>
    </div>
    <template #footer>
      <el-button @click="btnPreview = !btnPreview">{{ btnPreview ? '隐藏预览' : '预览效果' }}</el-button>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">{{ isEdit ? '更新文章' : '创建文章' }}</el-button>
    </template>
  </el-dialog>

</template>

<script setup>
import { ref, reactive, defineProps, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, createArticle, updateArticle } from '@/api/admin'
import { fileBaseUrl } from '@/config/index.js'
import  RichTextEditor  from '@/components/RichTextEditor.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  categories: {
    type: Array,
    default: () => []
  },
  article: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = computed({
  get(){
    return props.modelValue
  },
  set(val){
    emit('update:modelValue', val)
  }
})

// !!表示取为布尔值
const isEdit = computed(() => !!props.article?.id)

// 监听编辑数据
watch(() => props.article, (newVal) => {
  if(newVal){
    nextTick(() => {
      Object.assign(formData, newVal)
      // 使用Business id
      formData.businessId = newVal.id
      // 封面url
      imgUrl.value = fileBaseUrl + newVal.coverImage
    })
  }
})

const handleClose = () => {
  dialogVisible.value = false
  // 重置表单
  formRef.value.resetFields()
  // 重置id
  businessId.value = ''
  // 重置标签
  formData.tagArray = []
  // 重置封面图片和数据
  handleRemove()
  emit('update:modelValue', false)
}

// 表单数据
const formData = reactive({
  "title": "",
  "content": "",
  "coverImage": "",
  "categoryId": null,
  "summary": "",
  "tags": "",
  "tagArray": [],
  "id": ""
})

const formRef = ref()

const rules = reactive({
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { max:200, message: '文章标题最多200个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true,  message: '请选择所属分类', trigger: 'blur' }
  ],
  summary: [
    { message: '请输入文章摘要', trigger: 'blur' }
  ],
  tags: [
    { message: '请输入标签', trigger: 'blur' }
  ],
  coverImage: [
    { required: true, message: '请输入封面图片', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
    { max:5000, message: '文章内容最多5000个字符', trigger: 'blur' }
  ],
})

const commonTags = [
'情绪管理', '焦虑', '抑郁', '压力', '睡眠',
'冥想', '正念', '放松', '心理健康', '自我成长',
'人际关系', '工作压力', '学习方法', '生活技巧'
]

// 上传
const imgUrl = ref('')

const beforeUpload = (file) => {
  // 针对上传的文件进行校验
  const isImage = file.type.startsWith('image')
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isImage) {
    ElMessage.error('请上传图片格式的文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('上传图片大小不能超过5MB')
    return false
  }
  return true
}

const businessId = ref(null)
const handleUploadRequest = async ({ file })  => {
  // UUID生成
  businessId.value = crypto.randomUUID()
  const fileRes = await uploadFile(file, {
    businessId: businessId.value

  })
  // 拼接完整的图片地址
  imgUrl.value = fileBaseUrl + fileRes.filePath
  formData.coverImage = fileRes.filePath

}

// 移除封面
const handleRemove = () => {
  imgUrl.value = ''
  formData.coverImage = ''
}

// 富文本
const handleContentChange = (data) => {
  formData.content = data.html
}

// 创建完成之后需要做的事情
const editorInstance = ref(null)
const handleEditorCreated = (editor) => {
  editorInstance.value = editor
  // 编辑
  if(formData.content && editor){
    nextTick(() => {
    editor.setHtml(formData.content)
    })
  }
}

const btnPreview = ref(false)

// 提交
const fromRef = ref()
const loading = ref(false)
const handleSubmit =  () => {
   formRef.value.validate((valid, fields) => {
    if (valid) {
      loading.value = true
    }
    const submitData = {
      ...formData,
      tags: formData.tagArray.join(',')
    }
    delete submitData.tagArray
    if (!isEdit.value){
      submitData.id = businessId.value
      createArticle(submitData).then(res => {
        loading.value = false
        ElMessage.success('创建成功')
        emit('success')
      })
    }else{
      // 编辑
      updateArticle(props.article.id, submitData).then(res => {
        loading.value = false
        ElMessage.success('更新成功')
        emit('success')
      })
    }
  })

}
</script>

<style lang="scss" scoped>
.cover-placeholder{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 120px;
  color:#8b949e;
  background-color: #f6f8fa;
}

.cover-image{
  width: 200px;
  height: 120px;
  display: block;
}
</style>