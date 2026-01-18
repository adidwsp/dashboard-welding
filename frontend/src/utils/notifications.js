import Vue from "vue";

const Notification = {
  install(Vue) {
    Vue.prototype.$notify = function (options) {
      const defaults = {
        type: "info",
        title: "Notification",
        text: "",
        duration: 5000,
      };

      const config = { ...defaults, ...options };

      // Create notification element
      const notification = document.createElement("div");
      notification.className = `notification notification-${config.type}`;
      notification.innerHTML = `
        <div class="notification-header">
          <i class="bi ${this.getNotificationIcon(config.type)} me-2"></i>
          <strong>${config.title}</strong>
          <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
            <i class="bi bi-x"></i>
          </button>
        </div>
        <div class="notification-body">
          ${config.text}
        </div>
      `;

      // Add to notification container
      let container = document.querySelector(".notification-container");
      if (!container) {
        container = document.createElement("div");
        container.className = "notification-container";
        document.body.appendChild(container);
      }

      container.appendChild(notification);

      // Auto remove after duration
      setTimeout(() => {
        if (notification.parentElement) {
          notification.remove();
        }
      }, config.duration);
    };

    Vue.prototype.getNotificationIcon = function (type) {
      const icons = {
        success: "bi-check-circle-fill",
        error: "bi-x-circle-fill",
        warning: "bi-exclamation-triangle-fill",
        info: "bi-info-circle-fill",
      };
      return icons[type] || icons.info;
    };
  },
};

Vue.use(Notification);

// Add CSS for notifications
const style = document.createElement("style");
style.textContent = `
.notification-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  max-width: 350px;
}

.notification {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 10px;
  animation: slideInRight 0.3s ease-out;
  overflow: hidden;
}

.notification-header {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  border-bottom: 1px solid;
}

.notification-body {
  padding: 15px;
  font-size: 0.875rem;
  line-height: 1.5;
}

.notification-close {
  background: none;
  border: none;
  margin-left: auto;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-success .notification-header {
  background-color: rgba(16, 185, 129, 0.1);
  border-bottom-color: #10b981;
  color: #065f46;
}

.notification-error .notification-header {
  background-color: rgba(239, 68, 68, 0.1);
  border-bottom-color: #ef4444;
  color: #991b1b;
}

.notification-warning .notification-header {
  background-color: rgba(245, 158, 11, 0.1);
  border-bottom-color: #f59e0b;
  color: #92400e;
}

.notification-info .notification-header {
  background-color: rgba(59, 130, 246, 0.1);
  border-bottom-color: #3b82f6;
  color: #1e40af;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}
`;

document.head.appendChild(style);

export default Notification;
