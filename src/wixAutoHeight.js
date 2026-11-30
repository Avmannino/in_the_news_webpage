const MESSAGE_TYPE = "VITE_AUTO_HEIGHT";

/* ========================================
   MEASURE ACTUAL PAGE CONTENT
   ======================================== */

function getContentHeight() {
  const root =
    document.getElementById("root");

  const newsPage =
    document.querySelector(".news-page");

  const heights = [0];

  /*
    Measure the actual News page
    rather than the iframe viewport.

    Avoid including documentElement
    or body scrollHeight in the normal
    measurement because those values
    can prevent the iframe from shrinking.
  */

  if (newsPage) {
    const rect =
      newsPage.getBoundingClientRect();

    heights.push(
      newsPage.scrollHeight,
      newsPage.offsetHeight,
      rect.height,
      rect.bottom + window.scrollY
    );
  }

  if (root) {
    const rect =
      root.getBoundingClientRect();

    heights.push(
      root.scrollHeight,
      root.offsetHeight,
      rect.height
    );
  }

  return Math.ceil(
    Math.max(...heights)
  );
}

/* ========================================
   WIX AUTO-HEIGHT INITIALIZATION
   ======================================== */

export function initWixAutoHeight() {
  if (
    typeof window === "undefined" ||
    window.parent === window
  ) {
    return;
  }

  const root =
    document.getElementById("root");

  if (!root) {
    return;
  }

  let lastHeight = 0;
  let lastViewportWidth = window.innerWidth;

  let animationFrame = null;
  let forceNextMeasurement = false;
  let disposed = false;

  const timeoutIds = new Set();

  /* ========================================
     SEND HEIGHT TO WIX
     ======================================== */

  const sendHeight = (force = false) => {
    if (disposed) {
      return;
    }

    if (force) {
      forceNextMeasurement = true;
    }

    if (animationFrame !== null) {
      return;
    }

    animationFrame =
      window.requestAnimationFrame(() => {
        animationFrame = null;

        const shouldForce =
          forceNextMeasurement;

        forceNextMeasurement = false;

        const height =
          getContentHeight();

        if (
          !Number.isFinite(height) ||
          height < 100
        ) {
          return;
        }

        if (
          !shouldForce &&
          height === lastHeight
        ) {
          return;
        }

        lastHeight = height;

        window.parent.postMessage(
          {
            type: MESSAGE_TYPE,
            height,
            pathname: window.location.pathname,
          },
          "*"
        );
      });
  };

  /* ========================================
     SCHEDULE ADDITIONAL MEASUREMENTS
     ======================================== */

  const clearMeasurements = () => {
    timeoutIds.forEach((id) => {
      window.clearTimeout(id);
    });

    timeoutIds.clear();
  };

  const scheduleMeasurements = () => {
    clearMeasurements();

    sendHeight(true);

    [
      50,
      100,
      250,
      500,
      750,
      1000,
      1500,
      2500,
    ].forEach((delay) => {
      const timeoutId =
        window.setTimeout(() => {
          timeoutIds.delete(timeoutId);

          sendHeight(true);
        }, delay);

      timeoutIds.add(timeoutId);
    });
  };

  /* ========================================
     RESIZE OBSERVER
     ======================================== */

  /*
    Automatically detects changes to:

    - Featured article layout
    - Article grid column count
    - Headline wrapping
    - Author and photo credit wrapping
    - Header and logo sizing
    - Footer position
    - Additional or removed articles
  */

  const resizeObserver =
    new ResizeObserver(() => {
      sendHeight();
    });

  resizeObserver.observe(root);

  /* ========================================
     MUTATION OBSERVER
     ======================================== */

  /*
    Detect React content changes,
    including image and logo fallbacks.
  */

  const mutationObserver =
    new MutationObserver(() => {
      sendHeight();
    });

  mutationObserver.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      "class",
      "style",
      "src",
      "hidden",
    ],
  });

  /* ========================================
     RESPONSIVE RESIZING
     ======================================== */

  const handleResize = () => {
    const currentWidth =
      window.innerWidth;

    /*
      Only restart the measurement
      sequence when the viewport WIDTH
      changes.

      Wix changing the iframe height
      should not trigger another full
      sequence of measurements.
    */

    if (
      currentWidth !== lastViewportWidth
    ) {
      lastViewportWidth = currentWidth;

      scheduleMeasurements();
    } else {
      sendHeight();
    }
  };

  const handleOrientationChange = () => {
    scheduleMeasurements();
  };

  window.addEventListener(
    "resize",
    handleResize
  );

  window.addEventListener(
    "orientationchange",
    handleOrientationChange
  );

  /* ========================================
     IMAGE LOADING
     ======================================== */

  /*
    News article images may load from
    external publisher websites.

    Some images are lazy-loaded, and
    others may fail due to hotlink
    restrictions.

    Capture these events even if the
    images are added after React mounts.
  */

  const handleMediaLoad = (event) => {
    if (
      event.target instanceof
      HTMLImageElement
    ) {
      sendHeight();
    }
  };

  root.addEventListener(
    "load",
    handleMediaLoad,
    true
  );

  root.addEventListener(
    "error",
    handleMediaLoad,
    true
  );

  /* ========================================
     WINDOW LOAD
     ======================================== */

  const handleWindowLoad = () => {
    scheduleMeasurements();
  };

  window.addEventListener(
    "load",
    handleWindowLoad
  );

  /* ========================================
     FONT LOADING
     ======================================== */

  /*
    Oswald and Inter can affect
    headline wrapping and article
    card heights after loading.
  */

  const handleFontsLoaded = () => {
    sendHeight(true);
  };

  if (document.fonts) {
    document.fonts.ready
      .then(handleFontsLoaded)
      .catch(() => {});

    document.fonts.addEventListener(
      "loadingdone",
      handleFontsLoaded
    );
  }

  /* ========================================
     INITIAL MEASUREMENTS
     ======================================== */

  scheduleMeasurements();

  /* ========================================
     CLEANUP
     ======================================== */

  return () => {
    disposed = true;

    resizeObserver.disconnect();

    mutationObserver.disconnect();

    clearMeasurements();

    window.removeEventListener(
      "resize",
      handleResize
    );

    window.removeEventListener(
      "orientationchange",
      handleOrientationChange
    );

    window.removeEventListener(
      "load",
      handleWindowLoad
    );

    root.removeEventListener(
      "load",
      handleMediaLoad,
      true
    );

    root.removeEventListener(
      "error",
      handleMediaLoad,
      true
    );

    if (document.fonts) {
      document.fonts.removeEventListener(
        "loadingdone",
        handleFontsLoaded
      );
    }

    if (animationFrame !== null) {
      window.cancelAnimationFrame(
        animationFrame
      );
    }
  };
}