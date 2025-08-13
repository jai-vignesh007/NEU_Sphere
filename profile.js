document.addEventListener('DOMContentLoaded', async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      console.error('No userId in localStorage!');
      return;
    }
  
    try {
      console.log(`🌐 fetching profile for ${userId}`);
      const res = await fetch(`http://localhost:5001/api/users/${userId}/profile`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const { followers, following, posts } = await res.json();
      document.getElementById('followerCount').textContent  = followers;
      document.getElementById('followingCount').textContent = following;
      document.getElementById('postsCount').textContent     = posts;
    } catch (err) {
      console.error('❌ profile.js error:', err);
    }
  });
  