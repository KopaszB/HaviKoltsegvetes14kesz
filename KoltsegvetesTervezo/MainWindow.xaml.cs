using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;
using NetworkHelper;

namespace KoltsegvetesTervezo
{
    
    public partial class MainWindow : Window
    {
        List<Kiadas> kiadasok = new List<Kiadas>();
        public MainWindow()
        {
            InitializeComponent();
            DataGridFeltolt();
            osszBevetelKiir();
        }
        public void DataGridFeltolt()
        {
            string url = "http://localhost:3000/kiadasok";
            kiadasok = Backend.GET(url).Send().As<List<Kiadas>>();
            dg_kiadasok.ItemsSource = kiadasok;
        }

        private void Btn_bevetelHozzaad_Click(object sender, RoutedEventArgs e)
        {
            string url = "http://localhost:3000/bevetel";
            if (string.IsNullOrWhiteSpace(tbx_forras.Text)||string.IsNullOrWhiteSpace(tbx_bevetelOsszeg.Text))
            {
                MessageBox.Show("Kérem, minden mezőt töltsön ki!", "Hiba", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }
            var ujBevetel = new Bevetel()
            {
                forras = tbx_forras.Text.Trim(),
                osszeg = int.Parse(tbx_bevetelOsszeg.Text.Trim())
            };
            try
            {
                Backend.POST(url).Body(ujBevetel).Send();
                MessageBox.Show("Sikeresen hozzáadva a bevételekhez!","Gratulálunk!",MessageBoxButton.OK,MessageBoxImage.Information);
                tbx_forras.Text = "";
                tbx_bevetelOsszeg.Text = "";
                osszBevetelKiir();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"{ex.Message}", "Hiba", MessageBoxButton.OK, MessageBoxImage.Warning);
            }
        }

        private void osszBevetelKiir()
        {
            string url = "http://localhost:3000/osszbevetel";
            try
            {
                int osszBevetel = Backend.GET(url).Send().As<int>();
                tbl_teljesBevetel.Text = osszBevetel.ToString();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"{ex.Message}", "Hiba", MessageBoxButton.OK, MessageBoxImage.Warning);
            }
            
        }

        private void Btn_bevetelTorol_Click(object sender, RoutedEventArgs e)
        {
            string url = "http://localhost:3000/beveteltorol";
            try
            {
                MessageBoxResult result = MessageBox.Show("Biztosan törölni kívánja a bevételeket?", "Bevételek törlése!", MessageBoxButton.YesNo, MessageBoxImage.Warning);
                if (result==MessageBoxResult.Yes)
                {
                    Backend.DELETE(url).Send();
                    MessageBox.Show("A bevételek sikeresen törölve lettek!");
                    osszBevetelKiir();
                }
                else
                {
                    return;
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"{ex.Message}", "Hiba", MessageBoxButton.OK, MessageBoxImage.Warning);
            }
        }

        private void Btn_kiadasokTorol_Click(object sender, RoutedEventArgs e)
        {

        }
    }
}
