// api.js (服务文件)
import axios from 'axios';

export function getCourseStats(token) {
  return axios.get('http://localhost:3000/api/course-stats', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
