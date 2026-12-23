/**
 * Reusable action layer separating UI buttons and future hand-gesture inputs
 * from the underlying Three.js scene controller.
 */
export function createTreeActions(sceneController, stateBridge) {
  return {
    // 旋轉 (Rotation)
    rotateBy(deltaRadians) {
      sceneController?.rotateBy(deltaRadians);
    },
    applyGestureRotation(deltaRadians, isActive, damping) {
      sceneController?.applyGestureRotation(deltaRadians, isActive, damping);
    },
    setAutoRotate(enabled) {
      sceneController?.setAutoRotate(enabled);
    },
    resetView() {
      sceneController?.resetView();
    },

    // 掛飾 (Ornaments)
    selectOrnament(type) {
      stateBridge?.onSelectOrnament?.(type);
      sceneController?.setSelectedOrnament(type);
    },
    updatePinchPreview(normPt, type) {
      sceneController?.updatePinchPreview(normPt, type);
    },
    dropPinchOrnament(normPt, type) {
      return Boolean(sceneController?.dropPinchOrnament(normPt, type));
    },
    setGestureSnowWind(active, windForce, snowBoost) {
      sceneController?.setGestureSnowWind(active, windForce, snowBoost);
    },
    hangOrnament(type, localPoint) {
      return Boolean(sceneController?.hangOrnament(type, localPoint));
    },
    hangOrnamentAuto(type) {
      return Boolean(sceneController?.hangOrnamentAuto(type));
    },
    clearOrnaments() {
      sceneController?.clearOrnaments();
    },
    getOrnamentCount() {
      return sceneController?.getOrnamentCount() ?? 0;
    },

    // 風雪 (Snow)
    setSnow(enabled) {
      const next = Boolean(enabled);
      stateBridge?.onSnowChange?.(next);
      sceneController?.setSnowEnabled(next);
    },
    toggleSnow() {
      const next = !stateBridge?.getSnow?.();
      stateBridge?.onSnowChange?.(next);
      sceneController?.setSnowEnabled(next);
      return next;
    },

    // 點燈 (Lights)
    setLights(enabled) {
      const next = Boolean(enabled);
      stateBridge?.onLightsChange?.(next);
      sceneController?.setLightsGlowing(next);
    },
    toggleLights() {
      const next = !stateBridge?.getLights?.();
      stateBridge?.onLightsChange?.(next);
      sceneController?.setLightsGlowing(next);
      return next;
    },

    // 星河 / 聚攏 (Formation)
    setFormation(mode) {
      const next = mode === 'galaxy' ? 'galaxy' : 'tree';
      stateBridge?.onFormationChange?.(next);
      sceneController?.setFormation(next);
    },

    // 主題 (Theme)
    setTheme(themeId) {
      stateBridge?.onThemeChange?.(themeId);
      sceneController?.setTheme(themeId);
    },

    // 重設 (Reset)
    resetAll() {
      stateBridge?.onResetAll?.();
      sceneController?.resetAll();
    },

    // 截圖 (Snapshot for Christmas Card)
    captureSnapshot(width, height) {
      return sceneController?.captureSnapshot(width, height) ?? null;
    },
  };
}
