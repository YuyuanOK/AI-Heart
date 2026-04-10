<template>
  <div class="backend-layout">
    <el-container class="main-container">
      <sizeBar />
      <el-container>
        <el-header>
          <navBar />
        </el-header>
        <el-main class="main-content">
          <router-view class="content-container"></router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>


<script setup>
// Sidebar 组件已导入，将在模板中使用
import sizeBar from './sizeBar.vue'
import navBar from './navBar.vue'
</script>

<style lang="scss" scoped>
.backend-layout {
  height: 100vh;
  .main-container{
    height: 100%;
  }
  .el-header{
    height: 74px !important; 
    background-color: #f5f7fa;
  }
  .content-container{
    padding: 20px;
    background-color: #fff;
    min-height:calc(100vh - 74px);
  }
}
</style>
