self.addEventListener('push',event=>{
  const {date}=event.data.json()
  event.waitUntil(self.registration.showNotification('Keep One',{
    body:'Ready to move? Your workout is here when you are.',
    tag:'keepone-'+date
  }))
})

self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
    const home=windows.find(client=>client.url.startsWith(self.registration.scope))
    if(home)return home.focus()
    return self.clients.openWindow(self.registration.scope)
  })())
})
