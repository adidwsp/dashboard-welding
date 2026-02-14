<template>
  <aside class="sidebar" :class="{ collapsed: collapsed }">
    <div class="sidebar-header">
      <div class="logo">
        <i class="bi bi-speedometer2"></i>
        <span v-if="!collapsed">Welding Dashboard</span>
      </div>
      <button class="toggle-btn" @click="$emit('toggle-sidebar')">
        <i
          class="bi"
          :class="collapsed ? 'bi-chevron-right' : 'bi-chevron-left'"
        ></i>
      </button>
    </div>

    <nav class="sidebar-nav">
      <ul class="nav flex-column">
        <li class="nav-item" :class="{ active: $route.name === 'dashboard' }">
          <router-link
            to="/dashboard"
            class="nav-link"
            @click.native="$emit('navigate', 'dashboard')"
          >
            <i class="bi bi-speedometer2"></i>
            <span v-if="!collapsed">Dashboard</span>
          </router-link>
        </li>

        <li class="nav-item" :class="{ active: $route.name === 'input-data' }">
          <router-link
            to="/input-data"
            class="nav-link"
            @click.native="$emit('navigate', 'input-data')"
          >
            <i class="bi bi-plus-circle"></i>
            <span v-if="!collapsed">Input Data</span>
          </router-link>
        </li>

        <li class="nav-item" :class="{ active: $route.name === 'reports' }">
          <router-link
            to="/reports"
            class="nav-link"
            @click.native="$emit('navigate', 'reports')"
          >
            <i class="bi bi-bar-chart"></i>
            <span v-if="!collapsed">Laporan</span>
          </router-link>
        </li>

        <li class="nav-item" :class="{ active: $route.name === 'trends' }">
          <router-link
            to="/trends"
            class="nav-link"
            @click.native="$emit('navigate', 'trends')"
          >
            <i class="bi bi-graph-up"></i>
            <span v-if="!collapsed">Trend Analysis</span>
          </router-link>
        </li>

        <li class="nav-item" :class="{ active: $route.name === 'parts' }">
          <router-link
            to="/parts"
            class="nav-link"
            @click.native="$emit('navigate', 'parts')"
          >
            <i class="bi bi-list-check"></i>
            <span v-if="!collapsed">Part Number</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <div class="sidebar-footer" v-if="!collapsed">
      <div class="company-info">
        <small class="text-muted">PT Mekar Armada Jaya</small>
        <small class="text-muted">Plant Tambun</small>
      </div>
    </div>
  </aside>
</template>

<script>
export default {
  name: "Sidebar",
  props: {
    collapsed: {
      type: Boolean,
      default: false,
    },
  },
};
</script>

<style lang="scss" scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  color: white;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
  transition: width 0.3s ease;
  box-shadow: 3px 0 10px rgba(0, 0, 0, 0.1);

  &.collapsed {
    width: 70px;

    .logo span,
    .nav-link span,
    .sidebar-footer {
      display: none;
    }
  }
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.2rem;
  font-weight: 600;
  color: white;

  i {
    font-size: 1.5rem;
    color: #3b82f6;
  }
}

.toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
}

.sidebar-nav {
  padding: 20px 0;
}

.nav {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin: 5px 15px;
}

.nav-link {
  color: #cbd5e1;
  padding: 12px 15px;
  border-radius: 8px;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
    text-decoration: none;
  }

  &.router-link-exact-active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  i {
    font-size: 1.2rem;
    min-width: 24px;
    text-align: center;
  }
}

.sidebar-footer {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.company-info {
  display: flex;
  flex-direction: column;
  gap: 4px;

  small {
    font-size: 0.75rem;
  }
}

// Responsive
@media (max-width: 768px) {
  .sidebar {
    width: 0;
    transform: translateX(-100%);

    &.collapsed {
      width: 0;
    }

    &:not(.collapsed) {
      width: 250px;
      transform: translateX(0);
    }
  }
}
</style>
