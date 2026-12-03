from django.apps import AppConfig

class PartnersConfig(AppConfig):
    name = 'partners'

    def ready(self):
        import partners.signals
