export function configureProducts(grid, provider, setCurrent, setChecked) {
  grid.setCheckBar({visible:true})
  grid.setRowIndicator({visible:true})
  grid.setStateBar({visible:true})
  grid.setFooter({visible:true})
  grid.setDisplayOptions({rowHeight:34, selectionStyle:'block'})
  grid.setColumnFilters('active', [
    { name:'Đang bán', criteria:'value = true' },
    { name:'Ngừng bán', criteria:'value = false' },
  ])
  const sync = () => setChecked(grid.getCheckedRows().map(row => provider.getValue(row,'id')))
  grid.onItemChecked = grid.onItemAllChecked = grid.onItemsChecked = sync
  grid.onCurrentRowChanged = (_,old,row) => setCurrent(row >= 0 ? provider.getValue(row,'id') : null)
}
