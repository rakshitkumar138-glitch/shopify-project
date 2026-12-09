

  

  document.querySelectorAll('.add-to-cart-btn').forEach(button => {
    button.addEventListener('click', function () {
      const iconBtn = this.previousElementSibling; // Adjust based on your HTML structure
      iconBtn.classList.toggle('active');
    });
  });





/* product js start */

document.addEventListener('DOMContentLoaded', function () {
  // ==== TAB SWITCHING ====
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const targetTab = this.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
      this.classList.add('active');
      const tabContent = document.getElementById(targetTab);
      if (tabContent) {
        tabContent.classList.add('active');
      }
    });
  });

  // ==== PRODUCT CARD LOGIC ====
  document.querySelectorAll('.product-card').forEach(card => {
    const variants = JSON.parse(card.dataset.variants);
    const selectedOptions = {};
    const option0 = card.dataset.option0;
    const option1 = card.dataset.option1;

    card.querySelectorAll('.swatch-color').forEach(btn => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('.swatch-color').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedOptions[option0] = btn.dataset.color;
        updateVariant();
      });
    });

    card.querySelectorAll('.swatch-size').forEach(btn => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('.swatch-size').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedOptions[option1] = btn.dataset.size;
        updateVariant();
      });
    });

    function updateVariant() {
      const matched = variants.find(v => {
        return v.options.every((val, i) => {
          const opt = card.dataset[`option${i}`];
          return selectedOptions[opt] === val;
        });
      });

      const button = card.querySelector('.select-options-button');
      if (matched) {
        card.dataset.selectedVariant = matched.id;
        button.textContent = '🛒 Add to Cart';
      } else {
        button.textContent = '🛒 Select Options';
      }
    }

    const button = card.querySelector('.select-options-button');
    if (button) {
      button.addEventListener('click', () => {
        const variantId = card.dataset.selectedVariant;
        const baseUrl = card.querySelector('.product-image-hover')?.getAttribute('href') || '#';
        if (variantId) {
          window.location.href = `${baseUrl}?variant=${variantId}`;
        } else {
          alert('Please select color and size.');
        }
      });
    }
  });

  // ==== WISHLIST LOGIC ====
 function getWishlist() {
    const wishlist = localStorage.getItem('wishlist');
    return wishlist ? JSON.parse(wishlist) : [];
  }

  // Function to save the wishlist to localStorage
  function saveWishlist(wishlist) {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }

  // Toggle the wishlist icon's color based on whether it's added
  function toggleWishlistIcon(button, isAdded) {
    if (isAdded) {
      button.classList.add('added');  // Change the icon color to red
    } else {
      button.classList.remove('added');  // Reset the color to white
    }
  }

  // Add or remove a product from the wishlist
  function toggleWishlist(handle) {
    const wishlist = getWishlist();
    const wishlistBtn = document.querySelector(`.product-icon-btn[data-handle="${handle}"]`);

    // Check if the product is already in the wishlist
    if (wishlist.includes(handle)) {
      // If it's already in the wishlist, remove it
      const updatedWishlist = wishlist.filter(item => item !== handle);
      saveWishlist(updatedWishlist);
      toggleWishlistIcon(wishlistBtn, false);
    } else {
      // If it's not in the wishlist, add it
      wishlist.push(handle);
      saveWishlist(wishlist);
      toggleWishlistIcon(wishlistBtn, true);
    }
  }

  // Update the wishlist icons when the page is loaded
  function updateWishlistIcons() {
    const wishlist = getWishlist();
    document.querySelectorAll('.product-icon-btn.one-1').forEach(button => {
      const handle = button.getAttribute('data-handle');
      const isAdded = wishlist.includes(handle);
      toggleWishlistIcon(button, isAdded);
    });
  }

  // Call the updateWishlistIcons function on page load
  updateWishlistIcons();

  // Add event listeners for each wishlist button
  document.querySelectorAll('.product-icon-btn.one-1').forEach(button => {
    button.addEventListener('click', function (e) {
      e.preventDefault();  // Prevent the default action of the button
      const handle = this.getAttribute('data-handle');
      if (handle) {
        toggleWishlist(handle);  // Toggle the wishlist for the specific product
      }
    });
  });
});

/* product js end */

/* Testimonial slider start */
  document.addEventListener("DOMContentLoaded", function () {
    $('.testimonial-slider').slick({
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 3000,
      dots: false,
      prevArrow: '<button class="slider-btn prev">&#10094;</button>',
      nextArrow: '<button class="slider-btn next">&#10095;</button>'
    });
  });
/* Testimonial slider end */

/* Block gallery start */

  document.addEventListener("DOMContentLoaded", function () {
    var $slider = $('.popup-slider');
    var isInitialized = false;

    $('.popup-gallery-item').on('click', function () {
      var index = $(this).data('index');
      $('.popup-overlay').fadeIn(300, function () {
        if (!isInitialized) {
          $slider.slick({
            slidesToShow: 1,
            slidesToScroll: 1,
            prevArrow: '<button class="slider-btn prev">&#10094;</button>',
            nextArrow: '<button class="slider-btn next">&#10095;</button>',
            infinite: true
          });
          isInitialized = true;
        } else {
          $slider.slick('refresh');
        }
        $slider.slick('slickGoTo', index);
      });
    });

    $('.close-popup, .popup-overlay').on('click', function (e) {
      if ($(e.target).is('.popup-overlay') || $(e.target).is('.close-popup')) {
        $('.popup-overlay').fadeOut();
      }
    });
  });
/* Block gallery end */


/* Logo slider start */
  document.addEventListener("DOMContentLoaded", function () {
    if (typeof jQuery !== 'undefined') {
      jQuery('.logo-slider').slick({
        slidesToShow: 6,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2000,
        prevArrow: '<button class="slider-btn prev">&#10094;</button>',
        nextArrow: '<button class="slider-btn next">&#10095;</button>',
        dots: false,
        responsive: [
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 3
            }
          },
          {
            breakpoint: 480,
            settings: {
              slidesToShow: 2
            }
          }
        ]
      });
    } else {
      console.error("jQuery not loaded");
    }
  });

/* Logo slider end */

/* wishlist-count start */
document.addEventListener("DOMContentLoaded", function () {
        function updateWishlistCount() {
          const countEl = document.getElementById("wishlist-count");
          const bubbleEl = document.getElementById("wishlist-bubble");
          const wishlistData = localStorage.getItem("shopify-wishlist");

          try {
            const wishlist = JSON.parse(wishlistData);
            const count = Array.isArray(wishlist) ? wishlist.length : 0;

            if (count > 0) {
              if (bubbleEl) bubbleEl.style.display = "flex";
              if (countEl) countEl.textContent = count;
            } else {
              if (bubbleEl) bubbleEl.style.display = "none";
            }
          } catch (err) {
            console.error("Invalid wishlist data", err);
            if (bubbleEl) bubbleEl.style.display = "none";
          }
        }

        // Initial update
        updateWishlistCount();

        // Hook into changes (optional: call this after add/remove)
        document.addEventListener("wishlist:updated", updateWishlistCount);
      });

/* wishlist-count end */

/* wishlist  strt */
      document.addEventListener("DOMContentLoaded", function () {
        const WISHLIST_KEY = 'shopify-wishlist';
        const getWishlist = () => JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
        const saveWishlist = (wishlist) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));

        function toggleWishlist(handle) {
          let wishlist = getWishlist();
          if (wishlist.includes(handle)) {
            wishlist = wishlist.filter(h => h !== handle);
          } else {
            wishlist.push(handle);
          }
          saveWishlist(wishlist);
          updateWishlistButtons();
          document.dispatchEvent(new Event("wishlist:updated"));
        }

        function updateWishlistButtons() {
          const wishlist = getWishlist();

          document.querySelectorAll(".wishlist-btn").forEach(btn => {
            const handle = btn.getAttribute("data-product-handle");

            if (wishlist.includes(handle)) {
              btn.classList.add("in-wishlist", "selected"); // ← Add 'selected' class

            } else {
              btn.classList.remove("in-wishlist", "selected");
            }
          });
        }

        document.body.addEventListener("click", function (e) {
          const btn = e.target.closest(".wishlist-btn");
          if (btn) {
            e.preventDefault();
            const handle = btn.getAttribute("data-product-handle");
            toggleWishlist(handle);
          }
        });

        updateWishlistButtons();
      });
/* wishlist  end */

// /*del-animate  start */
//   document.addEventListener("DOMContentLoaded", function () {
//     gsap.registerPlugin(ScrollTrigger);

//     gsap.fromTo("#countdown-timer div",
//       { y: 70 },
//       {
//         y: -70,
//         scrollTrigger: {
//           trigger: "#countdown-timer",
//           start: "top bottom",
//           end: "bottom top",
//           scrub: true,
//         },
//         ease: "sine.inOut"
//       }
//     );
//   });
// /* del-animate end */




 document.addEventListener('DOMContentLoaded', function () {
    const popup = document.getElementById('custom-newsletter-popup');
    const closeBtn = document.querySelector('.custom-close-popup');
    const disableCheckbox = document.getElementById('custom-disable-popup');

    // Show after 5s if not disabled
    if (localStorage.getItem('customPopupDisabled') !== 'true') {
      setTimeout(() => {
        popup.style.display = 'flex';
      }, 5000);
    }

    // Close popup
    closeBtn.addEventListener('click', () => {
      popup.style.display = 'none';
    });

    // Handle checkbox
    disableCheckbox.addEventListener('change', function () {
      if (this.checked) {
        localStorage.setItem('customPopupDisabled', 'true');
      } else {
        localStorage.removeItem('customPopupDisabled');
      }
    });
  });