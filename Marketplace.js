document.addEventListener("DOMContentLoaded", () => {
  const postProductButton = document.getElementById("postProductButton");
  const productFormContainer = document.getElementById("productFormContainer");
  const productForm = document.getElementById("product-form");
  const mediaInput = document.getElementById("media");
  const mediaPreviewContainer = document.getElementById("mediaPreviewContainer");

  const productList = document.getElementById("product-list");
  const categoryFilter = document.getElementById("categoryFilter");
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const paginationContainer = document.getElementById("pagination");
  const closeFormBtn = document.getElementById("closeFormBtn");

  let currentPage = 1;
  let totalPages = 1;
  const limit = 6;

  // Toggle product form
  postProductButton.addEventListener("click", () => {
    productFormContainer.style.display =
      productFormContainer.style.display === "none" || productFormContainer.style.display === ""
        ? "block"
        : "none";
  });

  // Media preview
  mediaInput.addEventListener("change", () => {
    mediaPreviewContainer.innerHTML = "";
    Array.from(mediaInput.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const isImage = file.type.startsWith("image");
        const isVideo = file.type.startsWith("video");

        if (isImage) {
          const img = document.createElement("img");
          img.src = e.target.result;
          img.style.maxWidth = "150px";
          img.style.maxHeight = "150px";
          img.style.borderRadius = "6px";
          mediaPreviewContainer.appendChild(img);
        } else if (isVideo) {
          const video = document.createElement("video");
          video.controls = true;
          video.src = e.target.result;
          video.style.maxWidth = "150px";
          video.style.maxHeight = "150px";
          video.style.borderRadius = "6px";
          mediaPreviewContainer.appendChild(video);
        }
      };
      reader.readAsDataURL(file);
    });
  });

  // Submit form
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(productForm);

    try {
      const res = await fetch("http://localhost:5001/api/post-marketplace", {
        method: "POST",
        body: formData
      });
      const result = await res.json();

      if (res.ok) {
        alert("✅ Product posted successfully!");
        renderProduct(result.item);
        productForm.reset();
        mediaPreviewContainer.innerHTML = "";
        productFormContainer.style.display = "none";
        fetchProducts(); // refresh
      } else {
        alert("❌ " + result.error);
      }
    } catch (error) {
      console.error("Error posting product:", error);
      alert("Something went wrong.");
    }
  });

  closeFormBtn.addEventListener("click", () => {
    productFormContainer.style.display = "none";
  });

  // Render card
  function renderProduct(product) {
    const card = document.createElement("div");
    card.classList.add("product-item");

    let mediaHTML = "";
    if (product.mediaUrls?.length > 0) {
      mediaHTML = `
        <div class="carousel">
          <button class="prev-btn">&#10094;</button>
          <div class="carousel-media-container">
            ${product.mediaUrls.map((url, index) => {
              const ext = url.split('.').pop().toLowerCase();
              const visible = index === 0 ? 'style="display:block"' : 'style="display:none"';
              return ext.match(/mp4|mov|webm/)
                ? `<video class="carousel-media" controls ${visible} src="http://localhost:5001${url}"></video>`
                : `<img class="carousel-media" ${visible} src="http://localhost:5001${url}" alt="Media" />`;
            }).join('')}
          </div>
          <button class="next-btn">&#10095;</button>
        </div>`;
    }

    card.innerHTML = `
      <h3>${product.title}</h3>
      <p><strong>Seller:</strong> ${product.sellerName}</p>
      <p><strong>Category:</strong> ${product.category}</p>
      <p><strong>Description:</strong> ${product.description}</p>
      <p><small>Posted by: ${product.postedBy}</small></p>
      ${mediaHTML}
    `;

    card.addEventListener("click", () => {
      window.location.href = `product.html?id=${product._id}`;
    });

    productList.appendChild(card);

    // Carousel logic
    const carousel = card.querySelector(".carousel");
    if (carousel) {
      const mediaItems = carousel.querySelectorAll(".carousel-media");
      const prevBtn = carousel.querySelector(".prev-btn");
      const nextBtn = carousel.querySelector(".next-btn");
      let currentIndex = 0;

      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        mediaItems[currentIndex].style.display = "none";
        currentIndex = (currentIndex - 1 + mediaItems.length) % mediaItems.length;
        mediaItems[currentIndex].style.display = "block";
      });

      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        mediaItems[currentIndex].style.display = "none";
        currentIndex = (currentIndex + 1) % mediaItems.length;
        mediaItems[currentIndex].style.display = "block";
      });
    }
  }

  // Fetch products with filters & pagination
  async function fetchProducts() {
    const category = categoryFilter.value;
    const search = searchInput.value.trim();

    let url = `http://localhost:5001/api/marketplaces?page=${currentPage}&limit=${limit}`;
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (search) params.append("search", search);
    if (params.toString()) url += `&${params.toString()}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      productList.innerHTML = "";
      paginationContainer.innerHTML = "";

      if (Array.isArray(data.items)) {
        data.items.forEach(renderProduct);
        totalPages = data.totalPages;
        currentPage = data.currentPage;
        renderPagination();
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      productList.innerHTML = "<p>⚠️ Could not load products.</p>";
    }
  }

  // Render pagination
  function renderPagination() {
    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.textContent = i;
      if (i === currentPage) btn.classList.add("active-page");
      btn.addEventListener("click", () => {
        currentPage = i;
        fetchProducts();
      });
      paginationContainer.appendChild(btn);
    }
  }

  // Trigger fetch on search / filter
  categoryFilter.addEventListener("change", () => {
    currentPage = 1;
    fetchProducts();
  });
  searchBtn.addEventListener("click", () => {
    currentPage = 1;
    fetchProducts();
  });
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      currentPage = 1;
      fetchProducts();
    }
  });

  // Initial load
  fetchProducts();
});
