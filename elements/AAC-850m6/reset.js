function(instance, context) {
    if (instance.data && instance.data.observer) {
        instance.data.observer.disconnect();
    }
    if (instance.data) {
        instance.data = {};
    }
}


