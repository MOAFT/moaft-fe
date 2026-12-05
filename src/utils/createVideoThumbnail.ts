/**
 * 동영상의 첫 화면을 이미지로 만들어 반환합니다.
 * 브라우저가 5초 안에 프레임을 만들지 못하면 전달받은 기본 이미지를 반환합니다.
 * 반환된 blob 주소는 사용하는 화면에서 더 이상 필요하지 않을 때 해제해야 합니다.
 */
export const createVideoThumbnail = (
  file: File,
  fallbackSrc: string,
): Promise<string> =>
  new Promise((resolve) => {
    const sourceUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    let finished = false;

    const timeoutId = window.setTimeout(() => finish(), 5000);

    const finish = (previewSrc = fallbackSrc) => {
      if (finished) return;
      finished = true;

      window.clearTimeout(timeoutId);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("error", handleError);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(sourceUrl);
      resolve(previewSrc);
    };

    const handleLoadedMetadata = () => {
      try {
        const seekTime =
          Number.isFinite(video.duration) && video.duration > 0
            ? Math.min(0.1, video.duration / 2)
            : 0;

        video.currentTime = seekTime;
      } catch {
        finish();
      }
    };

    const handleLoadedData = () => {
      if (!video.videoWidth || !video.videoHeight) {
        finish();
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");
      if (!context) {
        finish();
        return;
      }

      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (finished) return;
            finish(blob ? URL.createObjectURL(blob) : fallbackSrc);
          },
          "image/jpeg",
          0.85,
        );
      } catch {
        finish();
      }
    };

    const handleError = () => finish();

    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("error", handleError);
    video.src = sourceUrl;
    video.load();
  });
